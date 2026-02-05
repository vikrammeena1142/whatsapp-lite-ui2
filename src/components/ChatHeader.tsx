import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import Avatar from './Avatar';
import theme from '../constants/theme';
import type { Chat } from '../types';

interface ChatHeaderProps {
  chat: Chat;
  onBack: () => void;
  onUserPress?: () => void;
  isTyping?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  chat,
  onBack,
  onUserPress,
  isTyping = false,
}) => {
  const otherUser = chat.otherUser || chat.participants[0];

  const getStatusText = () => {
    if (isTyping) {
      return 'typing...';
    }

    if (otherUser?.isOnline) {
      return 'online';
    }

    if (otherUser?.lastSeen) {
      return `last seen ${formatDistanceToNow(new Date(otherUser.lastSeen), { addSuffix: true })}`;
    }

    return 'offline';
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name="chevron-back"
            size={theme.sizes.icon.lg}
            color={theme.colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.userInfo}
          onPress={onUserPress}
          activeOpacity={0.7}
        >
          <Avatar
            uri={chat.isGroupChat ? chat.groupAvatar : otherUser?.avatar}
            name={chat.isGroupChat ? chat.groupName : otherUser?.name}
            size={theme.sizes.avatar.md}
            online={!chat.isGroupChat && otherUser?.isOnline}
          />

          <View style={styles.textContainer}>
            <Text style={styles.name} numberOfLines={1}>
              {chat.isGroupChat ? chat.groupName : otherUser?.name || 'Unknown'}
            </Text>
            <Text
              style={[
                styles.status,
                (isTyping || otherUser?.isOnline) && styles.statusActive,
              ]}
              numberOfLines={1}
            >
              {getStatusText()}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {/* Handle video call */}}
          >
            <Ionicons
              name="videocam-outline"
              size={theme.sizes.icon.md}
              color={theme.colors.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {/* Handle voice call */}}
          >
            <Ionicons
              name="call-outline"
              size={theme.sizes.icon.md}
              color={theme.colors.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {/* Handle more options */}}
          >
            <Ionicons
              name="ellipsis-vertical"
              size={theme.sizes.icon.md}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    paddingTop: Platform.OS === 'ios' ? StatusBar.currentHeight || 44 : StatusBar.currentHeight || 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    height: theme.layout.headerHeight,
    paddingHorizontal: theme.spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.xs,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: theme.spacing.md,
    justifyContent: 'center',
  },
  name: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  status: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  statusActive: {
    color: theme.colors.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.xs,
  },
});

export default ChatHeader;