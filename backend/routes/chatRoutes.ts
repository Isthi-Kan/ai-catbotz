import express from 'express';
import {
  deleteChats,
  getChatById,
  getChats,
  saveChat,
  uploadImage,
} from '../controllers/chatController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { upload } from '../middlewares/multer.js';

const chatRouter = express.Router();

// Middleware to handle both 'file' or 'image' field names smoothly
const uploadSingleImage = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return upload.single('file')(req, res, next);
    }
    next();
  });
};

// Route definitions
chatRouter.post('/save-chat', authMiddleware, uploadSingleImage, saveChat);
chatRouter.get('/get-chats', authMiddleware, getChats);
chatRouter.get('/get-chat/:id', authMiddleware, getChatById);
chatRouter.delete('/delete-chats', authMiddleware, deleteChats);
chatRouter.delete('/delete-chat/:id', authMiddleware, deleteChats);
chatRouter.post('/upload-image', authMiddleware, uploadSingleImage, uploadImage);

export default chatRouter;
