import { create } from 'zustand';
import { chatAPI, messageAPI } from '../config/api';
import socketService from '../config/socket';
import type { ChatState, Chat, Message } from '../types';

/* ============================
   ZUSTAND CHAT STORE
============================ */
export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  selectedChat: null,
  messages: [],
  isLoading: false,
  isSending: false,
  error: null,
  typingUsers: new Map(),
  hasMore: true,
  currentPage: 1,

  /* ---------- Chats ---------- */
  fetchChats: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await chatAPI.getChats();
      set({ chats: response.chats || [], isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch chats', isLoading: false });
    }
  },

  createChat: async (userId: string): Promise<Chat> => {
    try {
      set({ isLoading: true, error: null });
      const response = await chatAPI.createChat(userId);
      const newChat = response.chat;

      set((state) => ({
        chats: [newChat, ...state.chats.filter(c => c._id !== newChat._id)],
        isLoading: false,
      }));

      return newChat;
    } catch (error: any) {
      set({ error: error.message || 'Failed to create chat', isLoading: false });
      throw error;
    }
  },

  selectChat: (chat: Chat) => {
    const prev = get().selectedChat;
    if (prev) socketService.leaveChat(prev._id);

    socketService.joinChat(chat._id);

    set({
      selectedChat: chat,
      messages: [],
      currentPage: 1,
      hasMore: true,
    });
  },

  /* ---------- Messages ---------- */
  fetchMessages: async (chatId: string, page = 1) => {
    try {
      set({ isLoading: true, error: null });

      const response = await messageAPI.getMessages(chatId, page);
      const { messages, pagination } = response;

      set((state) => ({
        messages: page === 1 ? messages : [...messages, ...state.messages],
        hasMore: pagination.hasMore,
        currentPage: pagination.currentPage,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch messages', isLoading: false });
    }
  },

  sendMessage: async (chatId: string, text: string, receiverId: string) => {
    try {
      set({ isSending: true, error: null });

      const response = await messageAPI.sendMessage({
        chatId,
        text,
        receiverId,
        type: 'text',
      });

      const newMessage = response.message;

      set((state) => ({
        messages: [...state.messages, newMessage],
        chats: state.chats.map(chat =>
          chat._id === chatId
            ? { ...chat, lastMessage: newMessage, updatedAt: new Date().toISOString() }
            : chat
        ),
        isSending: false,
      }));
    } catch (error: any) {
      set({ error: error.message || 'Failed to send message', isSending: false });
      throw error;
    }
  },

  sendMediaMessage: async (chatId, mediaUrl, type, receiverId) => {
    try {
      set({ isSending: true, error: null });

      const response = await messageAPI.sendMessage({
        chatId,
        mediaUrl,
        type,
        receiverId,
      });

      const newMessage = response.message;

      set((state) => ({
        messages: [...state.messages, newMessage],
        chats: state.chats.map(chat =>
          chat._id === chatId
            ? { ...chat, lastMessage: newMessage, updatedAt: new Date().toISOString() }
            : chat
        ),
        isSending: false,
      }));
    } catch (error: any) {
      set({ error: error.message || 'Failed to send media', isSending: false });
      throw error;
    }
  },

  editMessage: async (messageId, text) => {
    const response = await messageAPI.editMessage(messageId, text);
    set((state) => ({
      messages: state.messages.map(m => m._id === messageId ? response.message : m),
    }));
  },

  deleteMessage: async (messageId) => {
    await messageAPI.deleteMessage(messageId);
    set((state) => ({
      messages: state.messages.filter(m => m._id !== messageId),
    }));
  },

  addMessage: (message: Message) => {
    set((state) => {
      if (state.messages.some(m => m._id === message._id)) return state;

      return {
        messages: [...state.messages, message],
        chats: state.chats.map(chat =>
          chat._id === message.chat
            ? {
                ...chat,
                lastMessage: message,
                unreadCount:
                  chat._id === state.selectedChat?._id
                    ? chat.unreadCount
                    : (chat.unreadCount || 0) + 1,
                updatedAt: new Date().toISOString(),
              }
            : chat
        ),
      };
    });
  },

  updateMessageStatus: (messageId, status) => {
    set((state) => ({
      messages: state.messages.map(m =>
        m._id === messageId ? { ...m, status } : m
      ),
    }));
  },

  markMessagesAsRead: async (chatId) => {
    await messageAPI.markAsRead(chatId);
    set((state) => ({
      messages: state.messages.map(m =>
        m.chat === chatId ? { ...m, status: 'read' } : m
      ),
      chats: state.chats.map(c =>
        c._id === chatId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  },

  setTyping: (chatId, isTyping) => {
    set((state) => {
      const map = new Map(state.typingUsers);
      map.set(chatId, isTyping);
      return { typingUsers: map };
    });
  },

  clearError: () => set({ error: null }),

  reset: () => {
    set({
      chats: [],
      selectedChat: null,
      messages: [],
      isLoading: false,
      isSending: false,
      error: null,
      typingUsers: new Map(),
      hasMore: true,
      currentPage: 1,
    });
  },
}));

/* ============================
   SOCKET HANDLERS
============================ */
const handleReceiveMessage = (message: Message) =>
  useChatStore.getState().addMessage(message);

const handleMessageSent = (message: Message) =>
  useChatStore.getState().updateMessageStatus(message._id, message.status);

const handleMessageDeleted = ({ messageId }: { messageId: string }) =>
  useChatStore.setState(state => ({
    messages: state.messages.filter(m => m._id !== messageId),
  }));

const handleMessageUpdated = (message: Message) =>
  useChatStore.setState(state => ({
    messages: state.messages.map(m => m._id === message._id ? message : m),
  }));

const handleMessagesRead = ({ chatId }: { chatId: string }) =>
  useChatStore.getState().markMessagesAsRead(chatId);

const handleUserTyping = ({ chatId, isTyping }: any) =>
  useChatStore.getState().setTyping(chatId, isTyping);

const handleUserOnline = ({ userId }: { userId: string }): void => {
  useChatStore.setState((state) => ({
    chats: state.chats.map((chat) => {
      if (!chat.otherUser) return chat;

      if (chat.otherUser._id !== userId) return chat;

      return {
        ...chat,
        otherUser: {
          ...chat.otherUser, // now TS knows this is User
          isOnline: true,
        },
      };
    }),
  }));
};

const handleUserOffline = ({
  userId,
  lastSeen,
}: {
  userId: string;
  lastSeen: string;
}): void => {
  useChatStore.setState((state) => ({
    chats: state.chats.map((chat) => {
      if (!chat.otherUser) return chat;

      if (chat.otherUser._id !== userId) return chat;

      return {
        ...chat,
        otherUser: {
          ...chat.otherUser, // fully typed User
          isOnline: false,
          lastSeen,
        },
      };
    }),
  }));
};


/* ============================
   SOCKET SETUP & CLEANUP
============================ */
export const setupChatSocketListeners = () => {
  socketService.on('receive-message', handleReceiveMessage);
  socketService.on('message-sent', handleMessageSent);
  socketService.on('message-deleted', handleMessageDeleted);
  socketService.on('message-updated', handleMessageUpdated);
  socketService.on('messages-read', handleMessagesRead);
  socketService.on('user-typing', handleUserTyping);
  socketService.on('user-online', handleUserOnline);
  socketService.on('user-offline', handleUserOffline);
};

export const cleanupChatSocketListeners = () => {
  socketService.off('receive-message', handleReceiveMessage);
  socketService.off('message-sent', handleMessageSent);
  socketService.off('message-deleted', handleMessageDeleted);
  socketService.off('message-updated', handleMessageUpdated);
  socketService.off('messages-read', handleMessagesRead);
  socketService.off('user-typing', handleUserTyping);
  socketService.off('user-online', handleUserOnline);
  socketService.off('user-offline', handleUserOffline);
};
