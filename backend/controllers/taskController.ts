import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.js';
import { prisma } from '../config/prisma.js';

// Add new tasks
export const addTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const { title, category, taskDate, taskTime, reminder, repeat, isCompleted } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ success: false, message: 'Task title is required' });
        }

        const task = await prisma.task.create({
            data: {
                userId: Number(userId),
                title: title.trim(),
                category: category ? category.trim() : 'work',
                taskDate: taskDate ? new Date(taskDate) : undefined,
                taskTime: taskTime || 'None',
                reminder: reminder || 'None',
                repeat: repeat || 'None',
                isCompleted: isCompleted ?? false,
            },
        });

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task,
        });
    } catch (error: any) {
        console.error('Error adding task:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Edit existing tasks
export const editTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const taskId = Number(id);
        if (isNaN(taskId)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const existingTask = await prisma.task.findFirst({
            where: { id: taskId, userId: Number(userId) },
        });

        if (!existingTask) {
            return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
        }

        const { title, category, taskDate, taskTime, reminder, repeat, isCompleted } = req.body;

        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(category !== undefined && { category: category.trim() }),
                ...(taskDate !== undefined && { taskDate: taskDate ? new Date(taskDate) : null }),
                ...(taskTime !== undefined && { taskTime }),
                ...(reminder !== undefined && { reminder }),
                ...(repeat !== undefined && { repeat }),
                ...(isCompleted !== undefined && { isCompleted: Boolean(isCompleted) }),
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            task: updatedTask,
        });
    } catch (error: any) {
        console.error('Error editing task:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Delete tasks
export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const taskId = Number(id);
        if (isNaN(taskId)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const existingTask = await prisma.task.findFirst({
            where: { id: taskId, userId: Number(userId) },
        });

        if (!existingTask) {
            return res.status(404).json({ success: false, message: 'Task not found or unauthorized' });
        }

        await prisma.task.delete({
            where: { id: taskId },
        });

        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
        });
    } catch (error: any) {
        console.error('Error deleting task:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Get tasks for specific user 
export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const tasks = await prisma.task.findMany({
            where: { userId: Number(userId) },
            orderBy: { createdAt: 'desc' },
        });

        return res.status(200).json({
            success: true,
            tasks,
        });
    } catch (error: any) {
        console.error('Error fetching tasks:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};