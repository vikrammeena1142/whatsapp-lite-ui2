import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';
import Avatar from './Avatar';
import theme from '../constants/theme';
import type { ChatItemProps } from '../types';

const ChatItem: React.FC<ChatItemProps> = ({ chat, currentUserId, onPress }) => {
  const otherUser = chat.otherUser || chat.participants.find(p => p._id !== currentUserId);
  
  const formatTime = (date: string | Date) => {
    const messageDate = new Date(date);
    
    if (isToday(messageDate)) {
      return format(messageDate, 'HH:mm');
    }
    
    if (isYesterday(messageDate)) {
      return 'Yesterday';
    }
    
    // Within last week
    const daysAgo = Math.floor((Date.now() - messageDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysAgo < 7) {
      return format(messageDate, 'EEEE');
    }
    
    return format(messageDate, 'dd/MM/yyyy');
  };

  const getLastMessageText = () => {
    if (!chat.lastMessage) return 'No messages yet';
    
    const text = chat.lastMessage.text || '';
    const isMine = typeof chat.lastMessage.sender === 'string'
      ? chat.lastMessage.sender === currentUserId
      : chat.lastMessage.sender._id === currentUserId;
    
    const prefix = isMine ? 'You: ' : '';
    return prefix + text;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(chat)}
      activeOpacity={0.7}
    >
      <Avatar
        uri={otherUser?.avatar}
        name={otherUser?.name || 'Unknown'}
        size={theme.sizes.avatar.lg}
        online={otherUser?.isOnline}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {chat.isGroupChat ? chat.groupName : otherUser?.name || 'Unknown'}
          </Text>
          <Text style={styles.time}>
            {chat.lastMessage ? formatTime(chat.updatedAt) : ''}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text
            style={[
              styles.lastMessage,
              chat.unreadCount > 0 && styles.unreadMessage,
            ]}
            numberOfLines={1}
          >
            {getLastMessageText()}
          </Text>
          
          {chat.unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: theme.spacing.base,
    backgroundColor: theme.colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  content: {
    flex: 1,
    marginLeft: theme.spacing.md,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  name: {
    flex: 1,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  time: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    flex: 1,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  unreadMessage: {
    fontWeight: theme.typography.fontWeight.semiBold,
    color: theme.colors.text,
  },
  badge: {
    backgroundColor: theme.colors.unreadBadge,
    borderRadius: theme.borderRadius.round,
    minWidth: 20,
    height: 20,
    paddingHorizontal: theme.spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
  },
});

export default ChatItem;