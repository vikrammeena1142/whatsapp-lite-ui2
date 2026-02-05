import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = __DEV__ 
  ? 'http://192.168.1.33:5000/api'  // Update with your local IP
  : 'https://your-production-api.com/api';

export const API_URL = API_BASE_URL;
export const SOCKET_URL = API_BASE_URL.replace('/api', '');

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    
    // Log request in development
    if (__DEV__) {
      console.log('🚀 Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle responses and errors
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (__DEV__) {
      console.log('✅ Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }
    
    // Handle new API response format
    if (response.data?.success !== undefined) {
      return response.data;
    }
    
    return response;
  },
  async (error: AxiosError) => {
    // Log error in development
    if (__DEV__) {
      console.error('❌ API Error:', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });
    }
    
    // Handle specific error cases
    if (error.response) {
      const { status, data } = error.response;
      
      // Unauthorized - clear auth data
      if (status === 401) {
        await AsyncStorage.multiRemove(['token', 'user']);
        // You might want to navigate to login here
        // navigationRef.navigate('Login');
      }
      
      // Extract error message from new API format
      const errorMessage = (data as any)?.message || error.message;
      
      return Promise.reject({
        status,
        message: errorMessage,
        data,
      });
    }
    
    // Network error
    if (error.request) {
      return Promise.reject({
        status: 0,
        message: 'Network error. Please check your internet connection.',
      });
    }
    
    // Something else happened
    return Promise.reject({
      status: -1,
      message: error.message || 'An unexpected error occurred',
    });
  }
);

// API methods
export const authAPI = {
  register: async (data: { name: string; email: string; password: string }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  
  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  searchUsers: async (query: string) => {
    const response = await api.get('/auth/users/search', { params: { q: query } });
    return response.data;
  },
};

export const chatAPI = {
  getChats: async () => {
    const response = await api.get('/chats');
    return response.data;
  },
  
  createChat: async (userId: string) => {
    const response = await api.post('/chats', { userId });
    return response.data;
  },
  
  getChatById: async (chatId: string) => {
    const response = await api.get(`/chats/${chatId}`);
    return response.data;
  },
  
  deleteChat: async (chatId: string) => {
    const response = await api.delete(`/chats/${chatId}`);
    return response.data;
  },
};

export const messageAPI = {
  getMessages: async (chatId: string, page = 1, limit = 50) => {
    const response = await api.get(`/messages/${chatId}`, {
      params: { page, limit },
    });
    return response.data;
  },
  
  sendMessage: async (data: {
    chatId: string;
    text?: string;
    receiverId: string;
    type?: string;
    mediaUrl?: string;
  }) => {
    const response = await api.post('/messages', data);
    return response.data;
  },
  
  markAsRead: async (chatId: string, messageIds?: string[]) => {
    const response = await api.post('/messages/read', { chatId, messageIds });
    return response.data;
  },
  
  editMessage: async (messageId: string, text: string) => {
    const response = await api.patch(`/messages/${messageId}`, { text });
    return response.data;
  },
  
  deleteMessage: async (messageId: string, deleteForEveryone = false) => {
    const response = await api.delete(`/messages/${messageId}`, {
      data: { deleteForEveryone },
    });
    return response.data;
  },
};

// Utility functions
export const setAuthToken = async (token: string) => {
  await AsyncStorage.setItem('token', token);
};

export const removeAuthToken = async () => {
  await AsyncStorage.removeItem('token');
};

export const getAuthToken = async () => {
  return await AsyncStorage.getItem('token');
};

// Export configured axios instance
export default api;