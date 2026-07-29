import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sendOtpEmail, sendStatusChangeEmail, sendAccountDeletionEmail } from '../utils/sendEmail.js';
import { otpStore } from '../utils/otpStore.js';

// Generate JWT Token
const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, { expiresIn: '30d' });
};

// Send OTP to Email (Step 1 of Signup)
export const sendOtp = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // 1. Check if user already exists in DB
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists' });
        }

        // 2. Generate 6-digit random OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Store pending registration data (expires in 10 minutes)
        otpStore.set(normalizedEmail, {
            otp,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            hashedPassword,
            expiresAt: Date.now() + 10 * 60 * 1000,
        });

        // 5. Send Email
        await sendOtpEmail(normalizedEmail, otp, firstName.trim());

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully to your email',
        });
    } catch (error: any) {
        console.error('Error sending OTP:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to send OTP. Please check your email address.' });
    }
};

// Verify OTP & Create Account (Step 2 of Signup)
export const verifyOtp = async (req: Request, res: Response) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const pendingUser = otpStore.get(normalizedEmail);

        if (!pendingUser) {
            return res.status(400).json({ success: false, message: 'OTP expired or registration request not found. Please try signing up again.' });
        }

        if (pendingUser.otp !== otp.trim()) {
            return res.status(400).json({ success: false, message: 'Invalid OTP code. Please check your email and try again.' });
        }

        // Check if user was registered in the meantime
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({ success: false, message: 'User is already registered' });
        }

        // Create User in Neon DB
        const user = await prisma.user.create({
            data: {
                firstName: pendingUser.firstName,
                lastName: pendingUser.lastName,
                email: pendingUser.email,
                password: pendingUser.hashedPassword,
            },
        });

        // Delete pending OTP entry
        otpStore.delete(normalizedEmail);

        const token = generateToken(user.id.toString());
        const userData: any = { ...user };
        delete userData.password;

        return res.status(201).json({
            success: true,
            message: 'Account created successfully!',
            user: userData,
            token,
        });
    } catch (error: any) {
        console.error('Error verifying OTP:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Resend OTP
export const resendOtp = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const pendingUser = otpStore.get(normalizedEmail);

        if (!pendingUser) {
            return res.status(400).json({ success: false, message: 'Registration session expired. Please start signup again.' });
        }

        // Generate new OTP
        const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
        pendingUser.otp = newOtp;
        pendingUser.expiresAt = Date.now() + 10 * 60 * 1000;
        otpStore.set(normalizedEmail, pendingUser);

        await sendOtpEmail(normalizedEmail, newOtp, pendingUser.firstName);

        return res.status(200).json({
            success: true,
            message: 'A new OTP has been sent to your email',
        });
    } catch (error: any) {
        console.error('Error resending OTP:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to resend OTP' });
    }
};

// Request OTP for Password Reset (Forgot Password)
export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email, role } = req.body;
        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if user exists in DB
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) {
            return res.status(400).json({ success: false, message: 'No account found with this email address' });
        }

        // Validate role requirement if provided (e.g. USER or ADMIN)
        if (role && user.role !== role) {
            return res.status(400).json({ success: false, message: 'No account found with this email address' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Store reset request in otpStore (10m expiry)
        otpStore.setReset(normalizedEmail, {
            otp,
            email: normalizedEmail,
            expiresAt: Date.now() + 10 * 60 * 1000,
            verified: false,
        });

        // Send OTP email
        await sendOtpEmail(normalizedEmail, otp, user.firstName);

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully to your email',
        });
    } catch (error: any) {
        console.error('Error in forgotPassword:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to send reset OTP' });
    }
};

// Verify OTP for Password Reset
export const verifyResetOtp = async (req: Request, res: Response) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'Email and OTP are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const pendingReset = otpStore.getReset(normalizedEmail);

        if (!pendingReset) {
            return res.status(400).json({ success: false, message: 'OTP expired or reset request not found. Please request a new code.' });
        }

        if (pendingReset.otp !== otp.trim()) {
            return res.status(400).json({ success: false, message: 'Invalid OTP code. Please check your email and try again.' });
        }

        // Generate a random reset token valid for 15 minutes
        const resetToken = jwt.sign({ email: normalizedEmail, purpose: 'reset-pwd' }, process.env.JWT_SECRET as string, { expiresIn: '15m' });

        pendingReset.verified = true;
        pendingReset.resetToken = resetToken;
        otpStore.setReset(normalizedEmail, pendingReset);

        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
            resetToken,
        });
    } catch (error: any) {
        console.error('Error in verifyResetOtp:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to verify OTP' });
    }
};

// Reset Password with New Password
export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { email, resetToken, newPassword } = req.body;

        if (!email || !newPassword) {
            return res.status(400).json({ success: false, message: 'Email and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const pendingReset = otpStore.getReset(normalizedEmail);

        if (!pendingReset || !pendingReset.verified) {
            return res.status(400).json({ success: false, message: 'Unauthorized or expired reset session. Please request a new OTP.' });
        }

        if (resetToken && pendingReset.resetToken && pendingReset.resetToken !== resetToken) {
            return res.status(400).json({ success: false, message: 'Invalid reset token. Please restart the process.' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password in Neon DB
        await prisma.user.update({
            where: { email: normalizedEmail },
            data: { password: hashedPassword },
        });

        // Clear reset session
        otpStore.deleteReset(normalizedEmail);

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully! You can now log in with your new password.',
        });
    } catch (error: any) {
        console.error('Error in resetPassword:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to reset password' });
    }
};

// Direct Register User (Fallback / legacy)
export const register = async (req: Request, res: Response) => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            firstName,
            lastName,
            email: email.toLowerCase(),
            password: hashedPassword,
        },
    });

    const token = generateToken(user.id.toString());

    const userData: any = { ...user };
    delete userData.password;

    res.status(201).json({ user: userData, token });
};

// Login User
export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'SUSPENDED') {
        return res.status(403).json({ success: false, message: 'Your account has been suspended. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user.id.toString());

    const userData: any = { ...user };
    delete userData.password;

    res.json({ user: userData, token });
};

// Admin Login (Only authorized ADMIN users can log in)
export const adminLogin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
        }

        if (user.role !== 'ADMIN') {
            return res.status(403).json({ success: false, message: 'Access denied: You do not have admin privileges' });
        }

        if (user.status !== 'ACTIVE') {
            return res.status(403).json({ success: false, message: 'Access denied: Admin account is inactive' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
        }

        const token = generateToken(user.id.toString());

        const userData: any = { ...user };
        delete userData.password;

        return res.status(200).json({
            success: true,
            message: 'Admin login successful',
            user: userData,
            token,
        });
    } catch (error: any) {
        console.error('Error in adminLogin:', error);
        return res.status(500).json({ success: false, message: error.message || 'Server error during admin login' });
    }
};


// Get Logged-in User Profile
export const getUserProfile = async (req: any, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const user = await prisma.user.findUnique({
            where: { id: Number(userId) },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.status(200).json({
            success: true,
            user,
        });
    } catch (error: any) {
        console.error('Error fetching user profile:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Update User Profile (firstName, lastName)
export const updateUserProfile = async (req: any, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const { firstName, lastName } = req.body;

        if (!firstName || !lastName) {
            return res.status(400).json({ success: false, message: 'First name and last name are required' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: Number(userId) },
            data: {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                createdAt: true,
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser,
        });
    } catch (error: any) {
        console.error('Error updating user profile:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Delete User Account
export const deleteAccount = async (req: any, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        await prisma.user.delete({
            where: { id: Number(userId) },
        });

        return res.status(200).json({
            success: true,
            message: 'Account deleted successfully',
        });
    } catch (error: any) {
        console.error('Error deleting user account:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};


// Get all users for admin dashboard (role: USER only)
export const getAllUsers = async (req: any, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            where: { role: 'USER' },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: { chats: true, tasks: true, agents: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return res.status(200).json({
            success: true,
            users,
        });
    } catch (error: any) {
        console.error('Error fetching all users:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to fetch users' });
    }
};

// Update user status by admin
export const updateUserStatus = async (req: any, res: Response) => {
    try {
        const { userId, status } = req.body;

        if (!userId || !status) {
            return res.status(400).json({ success: false, message: 'User ID and status are required' });
        }

        if (status !== 'ACTIVE' && status !== 'SUSPENDED') {
            return res.status(400).json({ success: false, message: 'Invalid status. Must be ACTIVE or SUSPENDED' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: Number(userId) },
            data: { status },
        });

        // Send email notification to user about status change
        await sendStatusChangeEmail(updatedUser.email, status, updatedUser.firstName);

        return res.status(200).json({
            success: true,
            message: `User status updated to ${status} and notification email sent`,
            user: updatedUser,
        });
    } catch (error: any) {
        console.error('Error updating user status:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to update user status' });
    }
};

// Delete user by admin
export const deleteUserByAdmin = async (req: any, res: Response) => {
    try {
        const userId = req.params.id || req.body.userId;

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const userToDelete = await prisma.user.findUnique({
            where: { id: Number(userId) },
        });

        if (!userToDelete) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        await prisma.user.delete({
            where: { id: Number(userId) },
        });

        // Send account deletion email to user
        await sendAccountDeletionEmail(userToDelete.email, userToDelete.firstName);

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully and notification email sent',
        });
    } catch (error: any) {
        console.error('Error deleting user by admin:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to delete user' });
    }
};

// Get admin dashboard real statistics
export const getAdminDashboardStats = async (req: any, res: Response) => {
    try {
        // 1. Total users (role: USER)
        const totalUsers = await prisma.user.count({
            where: { role: 'USER' },
        });

        // 2. Active users
        const activeUsers = await prisma.user.count({
            where: { role: 'USER', status: 'ACTIVE' },
        });

        // 3. Suspended users
        const suspendedUsers = await prisma.user.count({
            where: { role: 'USER', status: 'SUSPENDED' },
        });

        // 4. Total chats
        const totalChats = await prisma.chat.count();

        // 5. Total messages (AI requests)
        const totalMessages = await prisma.message.count();

        // 6. Total custom agents
        const totalAgents = await prisma.agent.count();

        // 7. Total tasks
        const totalTasks = await prisma.task.count();

        // 8. Recent users for live activity feed
        const recentUsers = await prisma.user.findMany({
            where: { role: 'USER' },
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, firstName: true, lastName: true, email: true, createdAt: true, status: true },
        });

        // 9. Recent chats
        const recentChats = await prisma.chat.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
        });

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                activeUsers,
                suspendedUsers,
                totalChats,
                totalMessages,
                totalAgents,
                totalTasks,
            },
            recentUsers,
            recentChats,
        });
    } catch (error: any) {
        console.error('Error fetching admin dashboard stats:', error);
        return res.status(500).json({ success: false, message: error.message || 'Failed to fetch dashboard stats' });
    }
};