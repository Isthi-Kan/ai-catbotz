import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.js';
import { prisma } from '../config/prisma.js';

// Agent Creation by user
export const createAgent = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const { agentName, instruction, icon } = req.body;

        if (!agentName || !instruction) {
            return res.status(400).json({ success: false, message: 'Agent name and instructions are required' });
        }

        const agent = await prisma.agent.create({
            data: {
                agentName: agentName.trim(),
                instruction: instruction.trim(),
                icon: icon || '🤖',
                userId: Number(userId),
            },
        });

        return res.status(201).json({
            success: true,
            message: 'Agent created successfully',
            agent,
        });
    } catch (error: any) {
        console.error('Error creating agent:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Get Agents for Specific user
export const getAgents = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const agents = await prisma.agent.findMany({
            where: { userId: Number(userId) },
            orderBy: { createdAt: 'desc' },
        });

        return res.status(200).json({
            success: true,
            agents,
        });
    } catch (error: any) {
        console.error('Error fetching agents:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Edit Agent by user
export const editAgent = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const { agentName, instruction, icon } = req.body;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const existingAgent = await prisma.agent.findFirst({
            where: { id: Number(id), userId: Number(userId) },
        });

        if (!existingAgent) {
            return res.status(404).json({ success: false, message: 'Agent not found' });
        }

        const updatedAgent = await prisma.agent.update({
            where: { id: Number(id) },
            data: {
                ...(agentName && { agentName: agentName.trim() }),
                ...(instruction && { instruction: instruction.trim() }),
                ...(icon && { icon }),
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Agent updated successfully',
            agent: updatedAgent,
        });
    } catch (error: any) {
        console.error('Error updating agent:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};

// Delete Agent by user
export const deleteAgent = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized user' });
        }

        const existingAgent = await prisma.agent.findFirst({
            where: { id: Number(id), userId: Number(userId) },
        });

        if (!existingAgent) {
            return res.status(404).json({ success: false, message: 'Agent not found' });
        }

        await prisma.agent.delete({
            where: { id: Number(id) },
        });

        return res.status(200).json({
            success: true,
            message: 'Agent deleted successfully',
        });
    } catch (error: any) {
        console.error('Error deleting agent:', error);
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
};