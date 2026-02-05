import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import theme from '../constants/theme';
import type { MessageBubbleProps } from '../types';

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  currentUserId,
  onLongPress,
  onReply,
}) => {
  const isMine = typeof message.sender === 'string' 
    ? message.sender === currentUserId 
    : message.sender._id === currentUserId;

  const renderStatus = () => {
    if (!isMine) return null;
    
    const statusStyle = message.status === 'read' 
      ? styles.statusRead 
      : styles.statusDelivered;

    if (message.status === 'read') {
      return <Text style={statusStyle}>✓✓</Text>;
    }
    if (message.status === 'delivered') {
      return <Text style={statusStyle}>✓✓</Text>;
    }
    return <Text style={styles.statusSent}>✓</Text>;
  };

  const renderReplyPreview = () => {
    if (!message.replyTo || typeof message.replyTo === 'string') return null;

    return (
      <View style={styles.replyContainer}>
        <View style={styles.replyLine} />
        <View style={styles.replyContent}>
          <Text style={styles.replyText} numberOfLines={1}>
            {message.replyTo.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, isMine ? styles.myContainer : styles.otherContainer]}>
      <TouchableOpacity
        onLongPress={() => onLongPress?.(message)}
        activeOpacity={0.7}
        style={[
          styles.bubble,
          isMine ? styles.myBubble : styles.otherBubble,
        ]}
      >
        {renderReplyPreview()}
        
        <Text style={[styles.text, isMine ? styles.myText : styles.otherText]}>
          {message.text}
        </Text>

        <View style={styles.footer}>
          <Text style={[styles.time, isMine && styles.myTime]}>
            {format(new Date(message.createdAt), 'HH:mm')}
          </Text>
          {message.isEdited && (
            <Text style={[styles.edited, isMine && styles.myEdited]}>
              edited
            </Text>
          )}
          {renderStatus()}
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.base,
  },
  myContainer: {
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.sm,
  },
  myBubble: {
    backgroundColor: theme.colors.myMessageBg,
    borderBottomRightRadius: theme.borderRadius.sm,
  },
  otherBubble: {
    backgroundColor: theme.colors.otherMessageBg,
    borderBottomLeftRadius: theme.borderRadius.sm,
  },
  text: {
    fontSize: theme.typography.fontSize.base,
    lineHeight: theme.typography.lineHeight.base,
  },
  myText: {
    color: theme.colors.text,
  },
  otherText: {
    color: theme.colors.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  time: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  myTime: {
    color: theme.colors.textSecondary,
  },
  edited: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
    fontStyle: 'italic',
  },
  myEdited: {
    color: theme.colors.textSecondary,
  },
  statusSent: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.sent,
  },
  statusDelivered: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.delivered,
  },
  statusRead: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.read,
  },
  replyContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
    paddingLeft: theme.spacing.sm,
  },
  replyLine: {
    width: 3,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
    marginRight: theme.spacing.sm,
  },
  replyContent: {
    flex: 1,
  },
  replyText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
});

export default MessageBubble;