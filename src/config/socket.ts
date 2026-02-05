import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOCKET_URL } from './api';
import type { Message, TypingEvent, MessageReadEvent, UserStatusEvent } from '../types';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Set<Function>> = new Map();

  /**
   * Initialize socket connection with authentication
   */
  async connect(userId?: string): Promise<void> {
    try {
      // Get auth token
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.warn('No auth token found, cannot connect to socket');
        return;
      }

      // Disconnect existing connection
      if (this.socket?.connected) {
        this.disconnect();
      }

      console.log('🔌 Connecting to socket server...');

      // Create socket connection with auth
      this.socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        timeout: 10000,
      });

      this.setupEventListeners(userId);
    } catch (error) {
      console.error('Socket connection error:', error);
    }
  }

  /**
   * Setup socket event listeners
   */
  private setupEventListeners(userId?: string): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket?.id);
      this.reconnectAttempts = 0;

      // Join with user ID
      if (userId) {
        this.emit('join', userId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.socket?.disconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Setup message event listeners
    this.setupMessageListeners();
  }

  /**
   * Setup message-related event listeners
   */
  private setupMessageListeners(): void {
    if (!this.socket) return;

    // Message events
    this.socket.on('receive-message', (message: Message) => {
      this.notifyListeners('receive-message', message);
    });

    this.socket.on('message-sent', (message: Message) => {
      this.notifyListeners('message-sent', message);
    });

    this.socket.on('message-deleted', (data: { messageId: string; chatId: string }) => {
      this.notifyListeners('message-deleted', data);
    });

    this.socket.on('message-updated', (message: Message) => {
      this.notifyListeners('message-updated', message);
    });

    this.socket.on('messages-read', (data: MessageReadEvent) => {
      this.notifyListeners('messages-read', data);
    });

    // User events
    this.socket.on('user-online', (data: UserStatusEvent) => {
      this.notifyListeners('user-online', data);
    });

    this.socket.on('user-offline', (data: UserStatusEvent) => {
      this.notifyListeners('user-offline', data);
    });

    this.socket.on('user-typing', (data: TypingEvent) => {
      this.notifyListeners('user-typing', data);
    });

    // Notification events
    this.socket.on('new-message-notification', (data: any) => {
      this.notifyListeners('new-message-notification', data);
    });

    // Call events (for future implementation)
    this.socket.on('incoming-call', (data: any) => {
      this.notifyListeners('incoming-call', data);
    });

    this.socket.on('call-answered', (data: any) => {
      this.notifyListeners('call-answered', data);
    });

    this.socket.on('call-rejected', (data: any) => {
      this.notifyListeners('call-rejected', data);
    });

    this.socket.on('call-ended', (data: any) => {
      this.notifyListeners('call-ended', data);
    });
  }

  /**
   * Register event listener
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }

  /**
   * Unregister event listener
   */
  off(event: string, callback?: Function): void {
    if (!callback) {
      this.listeners.delete(event);
      return;
    }
    this.listeners.get(event)?.delete(callback);
  }

  /**
   * Notify all listeners for an event
   */
  private notifyListeners(event: string, data: any): void {
    this.listeners.get(event)?.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in ${event} listener:`, error);
      }
    });
  }

  /**
   * Emit event to server
   */
  emit(event: string, data?: any): void {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot emit event:', event);
      return;
    }

    this.socket.emit(event, data);
  }

  /**
   * Join a chat room
   */
  joinChat(chatId: string): void {
    this.emit('join-chat', chatId);
  }

  /**
   * Leave a chat room
   */
  leaveChat(chatId: string): void {
    this.emit('leave-chat', chatId);
  }

  /**
   * Send typing indicator
   */
  sendTyping(chatId: string, receiverId: string): void {
    this.emit('typing', { chatId, receiverId });
  }

  /**
   * Send stop typing indicator
   */
  sendStopTyping(chatId: string, receiverId: string): void {
    this.emit('stop-typing', { chatId, receiverId });
  }

  /**
   * Disconnect socket
   */
  disconnect(): void {
    if (this.socket) {
      console.log('Disconnecting socket...');
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Get socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }
}

// Export singleton instance
const socketService = new SocketService();
export default socketService;