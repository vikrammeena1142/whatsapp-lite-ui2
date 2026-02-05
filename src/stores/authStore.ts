import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, setAuthToken, removeAuthToken } from '../config/api';
import socketService from '../config/socket';
import type { AuthState, User, LoginData, RegisterData } from '../types';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,

  /**
   * Login user
   */
  login: async (data: LoginData) => {
    try {
      set({ isLoading: true, error: null });

      const response = await authAPI.login(data);
      const { token, user } = response;

      // Save token and user
      await setAuthToken(token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      // Update state
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });

      // Connect socket
      await socketService.connect(user._id);
    } catch (error: any) {
      console.error('Login error:', error);
      set({
        error: error.message || 'Login failed',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Register new user
   */
  register: async (data: RegisterData) => {
    try {
      set({ isLoading: true, error: null });

      const response = await authAPI.register(data);
      const { token, user } = response;

      // Save token and user
      await setAuthToken(token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      // Update state
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });

      // Connect socket
      await socketService.connect(user._id);
    } catch (error: any) {
      console.error('Register error:', error);
      set({
        error: error.message || 'Registration failed',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      set({ isLoading: true });

      // Call logout endpoint
      try {
        await authAPI.logout();
      } catch (error) {
        console.warn('Logout API call failed, continuing with local logout');
      }

      // Disconnect socket
      socketService.disconnect();

      // Clear storage
      await removeAuthToken();
      await AsyncStorage.multiRemove(['user', 'token']);

      // Reset state
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      console.error('Logout error:', error);
      set({
        error: error.message || 'Logout failed',
        isLoading: false,
      });
    }
  },

  /**
   * Update user data
   */
  updateUser: (user: User) => {
    set({ user });
    AsyncStorage.setItem('user', JSON.stringify(user));
  },

  /**
   * Clear error
   */
  clearError: () => set({ error: null }),
}));

/**
 * Initialize auth state from storage
 */
export const initializeAuth = async () => {
  try {
    const [token, userJson] = await AsyncStorage.multiGet(['token', 'user']);
    
    if (token[1] && userJson[1]) {
      const user = JSON.parse(userJson[1]);
      
      useAuthStore.setState({
        user,
        token: token[1],
        isAuthenticated: true,
      });

      // Connect socket
      await socketService.connect(user._id);
    }
  } catch (error) {
    console.error('Failed to initialize auth:', error);
  }
};