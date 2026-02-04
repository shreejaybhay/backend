import express from 'express';
import { forgotPassword, getUsers, loginUser, logoutUser, registerUser, resetPassword, resendVerification, verifyOTP, verifyUser } from '../controllers/userControllers.js';
import { isAuthenticated } from '../middleware/isAuthenticated.js';
import { userSchema, validateUser } from '../validators/userValidate.js';

const router = express.Router();

router.post('/register', validateUser(userSchema), registerUser);
router.get('/all', isAuthenticated, getUsers);
router.get("/verify/:token", verifyUser);
router.post('/login', loginUser);
router.post('/logout', isAuthenticated, logoutUser);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp/:email', verifyOTP)
router.post('/reset-password/:email', resetPassword)
router.post('/resend-verification', resendVerification);


export default router;