import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.js';
import { prisma } from '../config/prisma.js';
import cloudinary from '../config/cloudinary.js';

// Helper to upload file buffer or base64 string to Cloudinary
const uploadToCloudinary = async (
  fileData: { buffer: Buffer; mimetype: string } | string
): Promise<string> => {
  let dataURI: string;
  if (typeof fileData === 'string') {
    if (fileData.startsWith('http://') || fileData.startsWith('https://')) {
      return fileData; // Already a remote URL
    }
    if (fileData.startsWith('data:')) {
      dataURI = fileData;
    } else {
      dataURI = `data:image/jpeg;base64,${fileData}`;
    }
  } else {
    const b64 = Buffer.from(fileData.buffer).toString('base64');
    dataURI = `data:${fileData.mimetype};base64,${b64}`;
  }

  const result = await cloudinary.uploader.upload(dataURI, {
    folder: 'ai_catbotz_images',
    resource_type: 'image',
  });
  return result.secure_url;
};

// Upload standalone image to Cloudinary
export const uploadImage = async (req: AuthRequest, res: Response) => {
  try {
    const imageSource = req.file || req.body?.image || req.body?.file;
    if (!imageSource) {
      return res.status(400).json({ success: false, message: 'No image file or image payload provided' });
    }

    const imageUrl = await uploadToCloudinary(imageSource);

    return res.status(200).json({
      success: true,
      imageUrl,
    });
  } catch (error: any) {
    console.error('Error in uploadImage:', error);
    return res.status(500).json({
      success: false,
      message: 'Image upload failed',
      error: error.message || 'Internal server error',
    });
  }
};

// Save or update chat conversation and messages in database
export const saveChat = async (req: AuthRequest, res: Response) => {
  try {
    const userIdStr = req.userId;
    if (!userIdStr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: User ID missing' });
    }
    const userId = parseInt(userIdStr);

    let { chatId, title, messages, role, content, image, agentId } = req.body;

    // Handle image upload if provided via Multer file or body string
    let uploadedImageUrl: string | null = null;
    const imageInput = req.file || image || req.body?.file;

    if (imageInput) {
      try {
        uploadedImageUrl = await uploadToCloudinary(imageInput);
      } catch (imgErr: any) {
        console.error('Cloudinary upload error:', imgErr);
        return res.status(500).json({
          success: false,
          message: 'Failed to upload image to Cloudinary',
          error: imgErr.message || 'Image processing error',
        });
      }
    }

    // Parse messages if stringified JSON
    if (typeof messages === 'string') {
      try {
        messages = JSON.parse(messages);
      } catch (e) {
        messages = [];
      }
    }

    let parsedMessages: { role: string; content: string; image?: string | null }[] = [];

    if (Array.isArray(messages) && messages.length > 0) {
      parsedMessages = messages.map((m: any, index: number) => {
        const msgImage =
          m.image ||
          m.file ||
          (uploadedImageUrl && (m.role === 'user' || index === messages.length - 1)
            ? uploadedImageUrl
            : null);
        return {
          role: m.role || 'user',
          content: m.content || '',
          image: msgImage || null,
        };
      });
    } else if (content) {
      parsedMessages.push({
        role: role || 'user',
        content,
        image: uploadedImageUrl,
      });
    }

    if (parsedMessages.length === 0) {
      return res.status(400).json({ success: false, message: 'Content or messages array is required' });
    }

    // Determine chat title directly from user's first message
    const firstUserMsg = parsedMessages.find((m) => m.role === 'user') || parsedMessages[0];
    const userFirstMessageText = firstUserMsg?.content?.trim();
    const chatTitle = userFirstMessageText || (firstUserMsg?.image ? 'Image Message' : 'New Chat');
    const coverImage = agentId ? `agent_${agentId}` : (uploadedImageUrl || null);

    let chatResult;

    if (chatId) {
      const parsedChatId = parseInt(chatId);
      const existingChat = await prisma.chat.findFirst({
        where: { id: parsedChatId, userId },
      });

      if (!existingChat) {
        return res.status(404).json({ success: false, message: 'Chat not found or access denied' });
      }

      await prisma.message.createMany({
        data: parsedMessages.map((m) => ({
          role: m.role,
          content: m.content,
          image: m.image || null,
          chatId: parsedChatId,
        })),
      });

      chatResult = await prisma.chat.update({
        where: { id: parsedChatId },
        data: {
          updatedAt: new Date(),
          ...(coverImage ? { image: coverImage } : {}),
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    } else {
      chatResult = await prisma.chat.create({
        data: {
          title: chatTitle,
          image: coverImage,
          userId,
          messages: {
            create: parsedMessages.map((m) => ({
              role: m.role,
              content: m.content,
              image: m.image || null,
            })),
          },
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: chatId ? 'Chat updated successfully' : 'Chat created successfully',
      chat: chatResult,
    });
  } catch (error: any) {
    console.error('Error in saveChat:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save chat',
      error: error.message || 'Internal server error',
    });
  }
};

// Retrieve all chats for authenticated user
export const getChats = async (req: AuthRequest, res: Response) => {
  try {
    const userIdStr = req.userId;
    if (!userIdStr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: User ID missing' });
    }
    const userId = parseInt(userIdStr);

    const chats = await prisma.chat.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error: any) {
    console.error('Error in getChats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve chats',
      error: error.message || 'Internal server error',
    });
  }
};

// Retrieve a single chat by ID for authenticated user
export const getChatById = async (req: AuthRequest, res: Response) => {
  try {
    const userIdStr = req.userId;
    if (!userIdStr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: User ID missing' });
    }
    const userId = parseInt(userIdStr);
    const chatId = parseInt(req.params.id);

    if (isNaN(chatId)) {
      return res.status(400).json({ success: false, message: 'Invalid chat ID' });
    }

    const chat = await prisma.chat.findFirst({
      where: { id: chatId, userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    return res.status(200).json({
      success: true,
      chat,
    });
  } catch (error: any) {
    console.error('Error in getChatById:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve chat',
      error: error.message || 'Internal server error',
    });
  }
};

// Delete chat(s) for authenticated user
export const deleteChats = async (req: AuthRequest, res: Response) => {
  try {
    const userIdStr = req.userId;
    if (!userIdStr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: User ID missing' });
    }
    const userId = parseInt(userIdStr);

    const chatId = req.params.id || req.query.chatId || req.body?.chatId;

    if (chatId) {
      const parsedId = parseInt(chatId as string);
      const deleted = await prisma.chat.deleteMany({
        where: { id: parsedId, userId },
      });

      if (deleted.count === 0) {
        return res.status(404).json({ success: false, message: 'Chat not found or access denied' });
      }

      return res.status(200).json({
        success: true,
        message: 'Chat deleted successfully',
      });
    }

    const deleted = await prisma.chat.deleteMany({
      where: { userId },
    });

    return res.status(200).json({
      success: true,
      message: `All chats (${deleted.count}) deleted successfully`,
    });
  } catch (error: any) {
    console.error('Error in deleteChats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete chats',
      error: error.message || 'Internal server error',
    });
  }
};
