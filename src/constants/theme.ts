import { Platform } from 'react-native';

// Color palette
export const colors = {
  // Primary colors (WhatsApp-inspired)
  primary: '#25D366',
  primaryDark: '#1DA851',
  primaryLight: '#4FE584',
  
  // Background colors
  background: '#FFFFFF',
  backgroundSecondary: '#F0F2F5',
  backgroundTertiary: '#E9EDEF',
  
  // Dark mode
  darkBackground: '#0B141A',
  darkBackgroundSecondary: '#111B21',
  darkBackgroundTertiary: '#1F2C34',
  
  // Message bubbles
  myMessageBg: '#D9FDD3',
  otherMessageBg: '#FFFFFF',
  myMessageBgDark: '#005C4B',
  otherMessageBgDark: '#1F2C34',
  
  // Text colors
  text: '#111111',
  textSecondary: '#667781',
  textTertiary: '#8696A0',
  textDark: '#E9EDEF',
  textSecondaryDark: '#8696A0',
  
  // Status colors
  online: '#25D366',
  offline: '#8696A0',
  typing: '#06CF9C',
  
  // Message status
  sent: '#8696A0',
  delivered: '#53BDEB',
  read: '#53BDEB',
  
  // System colors
  error: '#F44336',
  warning: '#FF9800',
  success: '#4CAF50',
  info: '#2196F3',
  
  // UI elements
  border: '#E9EDEF',
  borderDark: '#2A3942',
  divider: '#DFE5E7',
  dividerDark: '#1F2C34',
  
  // Interactive elements
  link: '#039BE5',
  linkPressed: '#0277BD',
  
  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  
  // Input
  inputBackground: '#FFFFFF',
  inputBackgroundDark: '#2A3942',
  inputBorder: '#DFE5E7',
  inputBorderDark: '#3B4A54',
  
  // Special
  unreadBadge: '#25D366',
  mention: '#06CF9C',
  timestamp: '#667781',
};

// Typography
export const typography = {
  fontFamily: {
    regular: Platform.select({
      ios: 'System',
      android: 'Roboto',
      default: 'System',
    }),
    medium: Platform.select({
      ios: 'System',
      android: 'Roboto-Medium',
      default: 'System',
    }),
    semiBold: Platform.select({
      ios: 'System',
      android: 'Roboto-Medium',
      default: 'System',
    }),
    bold: Platform.select({
      ios: 'System',
      android: 'Roboto-Bold',
      default: 'System',
    }),
  },
  
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  
  lineHeight: {
    xs: 14,
    sm: 16,
    base: 20,
    md: 22,
    lg: 24,
    xl: 28,
    xxl: 32,
    xxxl: 36,
  },
  
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
  },
};

// Spacing
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

// Border radius
export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
  round: 9999,
};

// Shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Component sizes
export const sizes = {
  avatar: {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  },
  icon: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
  },
  button: {
    sm: 32,
    md: 44,
    lg: 52,
  },
  input: {
    sm: 36,
    md: 44,
    lg: 52,
  },
};

// Animation durations
export const animation = {
  fast: 150,
  normal: 250,
  slow: 350,
};

// Layout
export const layout = {
  headerHeight: 60,
  tabBarHeight: 60,
  inputHeight: 56,
  maxWidth: 600,
};

// Theme object
export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  sizes,
  animation,
  layout,
};

// Theme type
export type Theme = typeof theme;

// Default export
export default theme;