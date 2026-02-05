import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActionSheetIOS,
} from 'react-native';
import { useChatStore } from '../stores/chatStore';
import { useAuthStore } from '../stores/authStore';
import socketService from '../config/socket';
import ChatHeader from '../components/ChatHeader';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import theme from '../constants/theme';
import type { Message } from '../types';

const ChatScreen = ({ route, navigation }: any) => {
  const { chat } = route.params;
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const {
    messages,
    fetchMessages,
    sendMessage,
    markMessagesAsRead,
    selectChat,
    editMessage,
    deleteMessage,
    typingUsers,
    hasMore,
    currentPage,
  } = useChatStore();
  
  const { user } = useAuthStore();
  const [isTyping, setIsTyping] = useState(false);

  const otherUser = chat.otherUser || chat.participants.find((p: any) => p._id !== user?._id);

  useEffect(() => {
    selectChat(chat);
    fetchMessages(chat._id);
    markMessagesAsRead(chat._id);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [chat._id]);

  useEffect(() => {
    const chatIsTyping = typingUsers.get(chat._id);
    setIsTyping(chatIsTyping || false);
  }, [typingUsers, chat._id]);

  const handleSend = async (text: string) => {
    try {
      await sendMessage(chat._id, text, otherUser._id);
      
      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const handleTyping = (typing: boolean) => {
    if (typing) {
      socketService.sendTyping(chat._id, otherUser._id);
    } else {
      socketService.sendStopTyping(chat._id, otherUser._id);
    }
  };

  const handleMessageLongPress = (message: Message) => {
    const isMine =
      typeof message.sender === 'string'
        ? message.sender === user?._id
        : message.sender._id === user?._id;

    const options = ['Cancel'];
    const actions: string[] = [];

    if (isMine) {
      // Can edit within 15 minutes
      const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
      if (new Date(message.createdAt).getTime() > fifteenMinutesAgo) {
        options.push('Edit');
        actions.push('edit');
      }

      // Can delete within 1 hour for everyone
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      if (new Date(message.createdAt).getTime() > oneHourAgo) {
        options.push('Delete for Everyone');
        actions.push('deleteEveryone');
      }

      options.push('Delete for Me');
      actions.push('deleteMe');
    } else {
      options.push('Reply');
      actions.push('reply');
      options.push('Delete for Me');
      actions.push('deleteMe');
    }

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) return;
          handleMessageAction(message, actions[buttonIndex - 1]);
        }
      );
    } else {
      Alert.alert('Message Options', '', [
        ...actions.map((action) => ({
          text: options[actions.indexOf(action) + 1],
          onPress: () => handleMessageAction(message, action),
        })),
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const handleMessageAction = async (message: Message, action: string) => {
    switch (action) {
      case 'edit':
        Alert.prompt(
          'Edit Message',
          'Enter new text:',
          async (text) => {
            if (text && text.trim()) {
              try {
                await editMessage(message._id, text.trim());
              } catch (error) {
                Alert.alert('Error', 'Failed to edit message');
              }
            }
          },
          'plain-text',
          message.text
        );
        break;

      case 'deleteEveryone':
        Alert.alert(
          'Delete for Everyone?',
          'This message will be deleted for all participants.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                try {
                  await deleteMessage(message._id, true);
                } catch (error) {
                  Alert.alert('Error', 'Failed to delete message');
                }
              },
            },
          ]
        );
        break;

      case 'deleteMe':
        Alert.alert('Delete for You?', 'This message will be deleted for you only.', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteMessage(message._id, false);
              } catch (error) {
                Alert.alert('Error', 'Failed to delete message');
              }
            },
          },
        ]);
        break;

      case 'reply':
        // Implement reply functionality
        Alert.alert('Reply', 'Reply feature coming soon!');
        break;
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !useChatStore.getState().isLoading) {
      fetchMessages(chat._id, currentPage + 1);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <MessageBubble
      message={item}
      currentUserId={user?._id || ''}
      onLongPress={handleMessageLongPress}
    />
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ChatHeader
        chat={chat}
        onBack={() => navigation.goBack()}
        onUserPress={() => {
          // Navigate to user profile
        }}
        isTyping={isTyping}
      />

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id}
        
        contentContainerStyle={styles.messageList}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />

      <MessageInput onSend={handleSend} onTyping={handleTyping} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  messageList: {
    paddingVertical: theme.spacing.sm,
  },
});

export default ChatScreen;