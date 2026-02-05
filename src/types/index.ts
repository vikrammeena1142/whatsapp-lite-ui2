// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Message types
export interface Message {
  _id: string;
  chat: string;
  sender: string | User;
  receiver: string | User;
  text?: string;
  mediaUrl?: string;
  type: 'text' | 'image' | 'video' | 'file' | 'audio';
  status: 'sent' | 'delivered' | 'read';
  replyTo?: Message | string;
  isEdited?: boolean;
  editedAt?: Date | string;
  deletedFor?: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Chat types
export interface Chat {
  _id: string;
  participants: User[];
  otherUser?: User;
  isGroupChat: boolean;
  groupName?: string;
  groupAvatar?: string;
  groupAdmin?: string;
  lastMessage?: Message;
  unreadCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalMessages: number;
  hasMore: boolean;
}

export interface MessagesResponse {
  messages: Message[];
  pagination: PaginationInfo;
}

// Form data types
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Socket event types
export interface TypingEvent {
  chatId: string;
  userId: string;
  isTyping: boolean;
}

export interface MessageReadEvent {
  chatId: string;
  readerId: string;
}

export interface UserStatusEvent {
  userId: string;
  isOnline: boolean;
  lastSeen?: Date | string;
}

export interface CallEvent {
  from: string;
  to: string;
  offer?: any;
  answer?: any;
  callType?: 'voice' | 'video';
}

// Navigation types
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ChatsList: undefined;
  Chat: { chat: Chat };
  Profile: { userId: string };
  Settings: undefined;
  SearchUsers: undefined;
};

// Component prop types
export interface MessageBubbleProps {
  message: Message;
  currentUserId: string;
  onLongPress?: (message: Message) => void;
  onReply?: (message: Message) => void;
}

export interface ChatItemProps {
  chat: Chat;
  currentUserId: string;
  onPress: (chat: Chat) => void;
}

export interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  online?: boolean;
  style?: any;
}

// Store types
export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

export interface ChatState {
  chats: Chat[];
  selectedChat: Chat | null;
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  typingUsers: Map<string, boolean>;
  hasMore: boolean;
  currentPage: number;
  
  fetchChats: () => Promise<void>;
  createChat: (userId: string) => Promise<Chat>;
  selectChat: (chat: Chat) => void;
  fetchMessages: (chatId: string, page?: number) => Promise<void>;
  sendMessage: (chatId: string, text: string, receiverId: string) => Promise<void>;
  sendMediaMessage: (chatId: string, mediaUrl: string, type: Message['type'], receiverId: string) => Promise<void>;
  editMessage: (messageId: string, text: string) => Promise<void>;
  deleteMessage: (messageId: string, deleteForEveryone?: boolean) => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessageStatus: (messageId: string, status: Message['status']) => void;
  markMessagesAsRead: (chatId: string) => Promise<void>;
  setTyping: (chatId: string, isTyping: boolean) => void;
  clearError: () => void;
  reset: () => void;
}

// Utility types
export type MessageAction = 'reply' | 'edit' | 'delete' | 'forward' | 'copy';

export interface MessageActionOption {
  id: MessageAction;
  label: string;
  icon: string;
  destructive?: boolean;
}