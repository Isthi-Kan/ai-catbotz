import express from 'express';
import {
  login,
  adminLogin,
  register,
  getUserProfile,
  updateUserProfile,
  deleteAccount,
  sendOtp,
  verifyOtp,
  resendOtp,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  getAllUsers,
  updateUserStatus,
  deleteUserByAdmin,
  getAdminDashboardStats,
} from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/auth.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/admin-login', adminLogin);
authRouter.post('/send-otp', sendOtp);
authRouter.post('/verify-otp', verifyOtp);
authRouter.post('/resend-otp', resendOtp);
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/verify-reset-otp', verifyResetOtp);
authRouter.post('/reset-password', resetPassword);
authRouter.get('/me', authMiddleware, getUserProfile);
authRouter.put('/update', authMiddleware, updateUserProfile);
authRouter.delete('/delete', authMiddleware, deleteAccount);

// Admin User Management Routes
authRouter.get('/admin/users', getAllUsers);
authRouter.put('/admin/user-status', updateUserStatus);
authRouter.delete('/admin/users/:id', deleteUserByAdmin);
authRouter.get('/admin/dashboard-stats', getAdminDashboardStats);

export default authRouter;