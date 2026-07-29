import axios from "axios";
import { BACKEND_URL, getSecureItem } from "./auth";

export const AIChatModel = async (messages: any) => {
  /* Send POST request using Axios */
  const response = await axios.post(
    "https://kravixstudio.com/api/v1/chat",
    {
      message: messages, // Messages to AI
      aiModel: "gpt-5",                     // Selected AI model
      outputType: "text"                         // 'text' or 'json'
    },
    {
      headers: {
        "Content-Type": "application/json",     // Tell server we're sending JSON
        "Authorization": "Bearer " + process.env.EXPO_PUBLIC_KRAVIX_STUDIO_API_KEY   // Replace with your API key
      }
    }
  );

  console.log(response.data); // Log API response
  return response.data; // Return the API response
};

// Generate image from text prompt using Pollinations AI
export const GenerateImageApi = async (prompt: string): Promise<string> => {
  const seed = Math.floor(Math.random() * 1000000);
  const encodedPrompt = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${seed}`;
};

// Upload image file to Cloudinary via backend
export const uploadImageApi = async (fileUri: string): Promise<string | null> => {
  try {
    const token = await getSecureItem('token');
    const formData = new FormData();
    const filename = fileUri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image/jpeg`;

    // @ts-ignore
    formData.append('image', {
      uri: fileUri,
      name: filename,
      type,
    });

    const response = await axios.post(`${BACKEND_URL}/api/chat/upload-image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (response.data?.success && response.data?.imageUrl) {
      return response.data.imageUrl;
    }
    return null;
  } catch (error: any) {
    console.error('Error uploading image:', error?.response?.data || error.message);
    return null;
  }
};

// Save or update chat history in Neon PostgreSQL via backend
export const saveChatApi = async (data: {
  chatId?: number | string | null;
  agentId?: string | null;
  title?: string;
  messages: any[];
}) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when saving chat');
      return null;
    }

    const response = await axios.post(`${BACKEND_URL}/api/chat/save-chat`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error saving chat:', error?.response?.data || error.message);
    return null;
  }
};

// Retrieve a single chat with full message history by ID
export const getChatByIdApi = async (chatId: string | number) => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.get(`${BACKEND_URL}/api/chat/get-chat/${chatId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching chat history:', error?.response?.data || error.message);
    return null;
  }
};

// Retrieve all user chats
export const getChatsApi = async () => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.get(`${BACKEND_URL}/api/chat/get-chats`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching chats:', error?.response?.data || error.message);
    return null;
  }
};

// Delete a single chat by ID
export const deleteChatApi = async (chatId: string | number) => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.delete(`${BACKEND_URL}/api/chat/delete-chat/${chatId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error deleting chat:', error?.response?.data || error.message);
    return null;
  }
};

// Create a new Agent in Neon PostgreSQL via backend
export const createAgentApi = async (data: {
  agentName: string;
  instruction: string;
  icon?: string;
}) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when creating agent');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.post(`${BACKEND_URL}/api/agent/create`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error creating agent:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to create agent',
    };
  }
};

// Fetch user custom agents from Neon PostgreSQL via backend
export const getAgentsApi = async () => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.get(`${BACKEND_URL}/api/agent/get`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching agents:', error?.response?.data || error.message);
    return null;
  }
};

// Edit an existing custom Agent in Neon PostgreSQL via backend
export const editAgentApi = async (
  agentId: number | string,
  data: {
    agentName?: string;
    instruction?: string;
    icon?: string;
  }
) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when editing agent');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.put(`${BACKEND_URL}/api/agent/edit/${agentId}`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error updating agent:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to update agent',
    };
  }
};

// Delete a custom Agent from Neon PostgreSQL via backend
export const deleteAgentApi = async (agentId: number | string) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when deleting agent');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.delete(`${BACKEND_URL}/api/agent/delete/${agentId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error deleting agent:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to delete agent',
    };
  }
};

// Fetch logged in user profile from Neon PostgreSQL via backend
export const getUserProfileApi = async () => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.get(`${BACKEND_URL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching user profile:', error?.response?.data || error.message);
    return null;
  }
};

// Update logged in user profile in Neon PostgreSQL via backend
export const updateUserProfileApi = async (data: { firstName: string; lastName: string }) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when updating profile');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.put(`${BACKEND_URL}/api/auth/update`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error updating profile:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to update profile',
    };
  }
};

// Create a new Task in Neon PostgreSQL via backend
export const createTaskApi = async (data: {
  title: string;
  category: string;
  taskDate?: Date | string;
  taskTime?: string;
  reminder?: string;
  repeat?: string;
  isCompleted?: boolean;
}) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when creating task');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.post(`${BACKEND_URL}/api/task/add`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error creating task:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to create task',
    };
  }
};

// Fetch user tasks from Neon PostgreSQL via backend
export const getTasksApi = async () => {
  try {
    const token = await getSecureItem('token');
    if (!token) return null;

    const response = await axios.get(`${BACKEND_URL}/api/task/get`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching tasks:', error?.response?.data || error.message);
    return null;
  }
};

// Edit an existing Task in Neon PostgreSQL via backend
export const editTaskApi = async (
  taskId: number | string,
  data: {
    title?: string;
    category?: string;
    taskDate?: Date | string;
    taskTime?: string;
    reminder?: string;
    repeat?: string;
    isCompleted?: boolean;
  }
) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when editing task');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.put(`${BACKEND_URL}/api/task/edit/${taskId}`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error updating task:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to update task',
    };
  }
};

// Delete a Task from Neon PostgreSQL via backend
export const deleteTaskApi = async (taskId: number | string) => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when deleting task');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.delete(`${BACKEND_URL}/api/task/delete/${taskId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error deleting task:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to delete task',
    };
  }
};

// Delete logged in user account from Neon PostgreSQL via backend
export const deleteAccountApi = async () => {
  try {
    const token = await getSecureItem('token');
    if (!token) {
      console.warn('No auth token found when deleting account');
      return { success: false, message: 'Authentication required' };
    }

    const response = await axios.delete(`${BACKEND_URL}/api/auth/delete`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error deleting account:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to delete account',
    };
  }
};

// Send OTP to user email for signup verification
export const sendOtpApi = async (data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/send-otp`, data, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error sending OTP:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to send verification email. Please check your email address.',
    };
  }
};

// Verify OTP & finalize account creation
export const verifyOtpApi = async (data: { email: string; otp: string }) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/verify-otp`, data, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error verifying OTP:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Invalid or expired OTP code. Please try again.',
    };
  }
};

// Resend OTP code
export const resendOtpApi = async (email: string) => {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/auth/resend-otp`,
      { email },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error resending OTP:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to resend OTP. Please try again later.',
    };
  }
};

// Request OTP for password reset
export const forgotPasswordApi = async (email: string, role: string = 'USER') => {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/auth/forgot-password`,
      { email, role },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.data) {
      return error.response.data;
    }
    return {
      success: false,
      message: 'No account found with this email address.',
    };
  }
};

// Verify OTP for password reset
export const verifyResetOtpApi = async (data: { email: string; otp: string }) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/verify-reset-otp`, data, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error in verifyResetOtpApi:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Invalid or expired reset code.',
    };
  }
};

// Reset password with new password
export const resetPasswordApi = async (data: {
  email: string;
  resetToken?: string;
  newPassword: string;
}) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/reset-password`, data, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error in resetPasswordApi:', error?.response?.data || error.message);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to reset password. Please try again.',
    };
  }
};