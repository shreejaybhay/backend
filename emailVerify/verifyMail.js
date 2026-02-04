import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const verifyMail = async (token, email) => {
   try {
      const transporter = nodemailer.createTransport({
         service: "gmail",
         auth: {
            user: process.env.EMAIL_SERVER_USER,
            pass: process.env.EMAIL_SERVER_PASSWORD, // app password
         },
      });

      const mailOptions = {
         from: process.env.EMAIL_FROM,
         to: email,
         subject: "Verify your email",
         html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333;">Verify Your Email Address</h2>
          <p>Thank you for registering! Please click the button below to verify your email address:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://192.168.1.2:8000/verify/${token}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Verify Email
            </a>
          </div>
          
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #007bff;">
            http://192.168.1.2:8000/verify/${token}
          </p>
          
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            This link will expire in 10 minutes. If you didn't create an account, please ignore this email.
          </p>
        </div>
      `,
      };

      await transporter.sendMail(mailOptions);

      return true; // success

   } catch (error) {
      console.error("Email error:", error.message);
      return false; // failure
   }
};


export const sendOtpMail = async (otp, email) => {
   try {
      const transporter = nodemailer.createTransport({
         service: "gmail",
         auth: {
            user: process.env.EMAIL_SERVER_USER,
            pass: process.env.EMAIL_SERVER_PASSWORD, // app password
         },
      });

      const mailOptions = {
         from: process.env.EMAIL_FROM,
         to: email,
         subject: "OTP Verification",
         html: `
        <p>Your OTP is: ${otp}</p>
      `,
      };

      await transporter.sendMail(mailOptions);

      return true; // success

   } catch (error) {
      console.error("Email error:", error.message);
      return false; // failure
   }
}