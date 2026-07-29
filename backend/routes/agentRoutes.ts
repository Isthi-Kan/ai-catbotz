import express from 'express';
import { createAgent, deleteAgent, editAgent, getAgents } from '../controllers/agentController.js';
import { authMiddleware } from '../middlewares/auth.js';

const agentRouter = express.Router();

agentRouter.post('/create', authMiddleware, createAgent);
agentRouter.get('/get', authMiddleware, getAgents);
agentRouter.put('/edit/:id', authMiddleware, editAgent);
agentRouter.delete('/delete/:id', authMiddleware, deleteAgent);

export default agentRouter;