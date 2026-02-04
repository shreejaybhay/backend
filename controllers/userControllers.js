import { sendOtpMail, verifyMail } from "../emailVerify/verifyMail.js";
import { Session } from "../models/sessionModel.js";
import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (req, res) => {
   try {
      const { username, email, password } = req.body;

      if (!username || !email || !password) {
         return res.status(400).json({ success: false, message: 'All fields are required' });
      }

      const userExists = await User.findOne({ email });
      if (userExists) {
         return res.status(400).json({ success: false, message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({ username, email, password: hashedPassword });

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '10m' });
      verifyMail(token, email)

      user.token = token;
      await user.save();

      return res.status(200).json({ success: true, message: 'User registered successfully', user });

   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const getUsers = async (req, res) => {
   try {
      const users = await User.find();
      return res.status(200).json({ success: true, users });

   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
};


export const verifyUser = async (req, res) => {
   try {
      const { token } = req.params;

      if (!token) {
         return res.status(400).json({ success: false, message: "Token not provided" });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);
      if (!user) {
         return res.status(404).json({ success: false, message: "User not found" });
      }

      if (user.isVerified) {
         return res.status(400).json({ success: false, message: "User already verified" });
      }

      user.isVerified = true;
      user.token = null;
      await user.save();

      // Check if request is from web browser (has Accept header with text/html)
      const acceptHeader = req.headers.accept;
      if (acceptHeader && acceptHeader.includes('text/html')) {
         // Redirect to app with success
         return res.redirect(`app://verify-email?token=${token}&verified=true`);
      }

      return res.status(200).json({ success: true, message: "Email verified successfully" });

   } catch (error) {
      if (error.name === 'TokenExpiredError') {
         // Find user by token to get email for resend functionality
         try {
            const decoded = jwt.decode(req.params.token);
            const user = await User.findById(decoded.id);
            
            // Check if request is from web browser
            const acceptHeader = req.headers.accept;
            if (acceptHeader && acceptHeader.includes('text/html')) {
               // Redirect to app with expired token info
               return res.redirect(`app://verify-email?token=${req.params.token}&expired=true&email=${user ? user.email : ''}`);
            }
            
            return res.status(400).json({ 
               success: false, 
               message: "Token expired", 
               expired: true,
               email: user ? user.email : null 
            });
         } catch (decodeError) {
            return res.status(401).json({ success: false, message: "Invalid or expired token" });
         }
      }
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
   }
};


export const loginUser = async (req, res) => {
   try {
      const { email, password } = req.body;

      if (!email || !password) {
         return res.status(400).json({ success: false, message: 'All fields are required' });
      }

      const user = await User.findOne({ email });
      if (!user) {
         return res.status(401).json({ success: false, message: 'User not found' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return res.status(400).json({ success: false, message: 'Invalid credentials' });
      }

      if (!user.isVerified) {
         return res.status(403).json({ success: false, message: 'Please verify your email' });
      }

      // check for existing session and delete it 
      const existingSession = await Session.findOne({ userId: user._id });
      if (existingSession) {
         await Session.deleteOne({ userId: user._id });
      }

      // create a new session 
      await Session.create({ userId: user._id });

      // Generate tokens
      const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '10d' });
      const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

      user.isLoggedIn = true;
      await user.save();

      return res.status(200).json({ success: true, message: `Wellcome back ${user.username}`, accessToken, refreshToken, user });
   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const logoutUser = async (req, res) => {
   try {
      const userId = req.userId;
      await Session.deleteMany({ userId });
      await User.findByIdAndUpdate(userId, { isLoggedIn: false });
      return res.status(200).json({ success: true, message: 'User logged out successfully' });
   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const forgotPassword = async (req, res) => {
   try {
      const { email } = req.body;
      if (!email) {
         return res.status(400).json({ success: false, message: 'Email is required' });
      }
      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ success: false, message: 'User not found' });
      }

      // 6 digit otp
      const otp = Math.floor(100000 + Math.random() * 900000);
      const otpExpiry = new Date(Date.now() + 1 * 60 * 1000); // 10 minutes from now
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
      await sendOtpMail(otp, email);
      return res.status(200).json({ success: true, message: 'OTP sent to your email' });
   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const verifyOTP = async (req, res) => {
   try {
      const { otp } = req.body;
      const email = req.params.email;

      if (!otp) {
         return res.status(400).json({ success: false, message: 'OTP is required' });
      }

      try {
         const user = await User.findOne({ email });
         if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
         }

         if (user.otp !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
         }

         if (user.otpExpiry < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP has expired' });
         }

         user.otp = null;
         user.otpExpiry = null;
         await user.save();
         return res.status(200).json({ success: true, message: 'Email verified successfully' });
      } catch (error) {
         return res.status(500).json({ success: false, message: error.message });
      }
   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const resetPassword = async (req, res) => {
   const { newPassword, confirmPassword } = req.body;

   const email = req.params.email;
   if (!newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
   }

   if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
   }

   try {
      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ success: false, message: 'User not found' });
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;
      await user.save();
      return res.status(200).json({ success: true, message: 'Password reset successfully' });
   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}

export const resendVerification = async (req, res) => {
   try {
      const { email } = req.body;

      if (!email) {
         return res.status(400).json({ success: false, message: 'Email is required' });
      }

      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (user.isVerified) {
         return res.status(400).json({ success: false, message: 'Email already verified' });
      }

      // Generate new verification token
      const newToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '10m' });
      
      // Update user with new token
      user.token = newToken;
      await user.save();

      // Send new verification email
      const emailSent = await verifyMail(newToken, email);

      if (emailSent) {
         return res.status(200).json({ success: true, message: 'Verification email sent successfully' });
      } else {
         return res.status(500).json({ success: false, message: 'Failed to send verification email' });
      }

   } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
   }
}