import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import theme from '../constants/theme';
;
import { useChatStore } from '../stores/chatStore';
import type { User } from '../types';
import { authAPI } from '../config/api';

const SearchUsersScreen = ({ navigation }: any) => {
  const { createChat } = useChatStore();

  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* -------------------------------
     🔹 Debounced search
  -------------------------------- */
  useEffect(() => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    const timeout = setTimeout(() => {
      searchUsers(query);
    }, 500); // debounce 500ms

    return () => clearTimeout(timeout);
  }, [query]);

  const searchUsers = async (text: string) => {
    try {
      setLoading(true);
      setError(null);

      // 🔁 CHANGE ENDPOINT IF NEEDED
      const response = await authAPI.searchUsers(text);

      setUsers(response.users || []);
    } catch (err: any) {
      setError(err.message || 'Failed to search users');
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------
     🔹 Create chat & navigate
  -------------------------------- */
  const handleUserPress = async (user: User) => {
    try {
      const chat = await createChat(user._id);
      navigation.replace('Chat', { chat });
    } catch (err) {
      console.log('Create chat error', err);
    }
  };

  /* -------------------------------
     🔹 Render user item
  -------------------------------- */
  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => handleUserPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.name?.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* 🔹 Search Header */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
        <TextInput
          placeholder="Search users by name or email"
          placeholderTextColor={theme.colors.textTertiary}
          value={query}
          onChangeText={setQuery}
          style={styles.input}
          autoFocus
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* 🔹 Loading */}
      {loading && <ActivityIndicator style={{ marginTop: 20 }} />}

      {/* 🔹 Error */}
      {error && <Text style={styles.error}>{error}</Text>}

      {/* 🔹 Results */}
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          !loading && query.length > 0 ? (
            <Text style={styles.empty}>No users found</Text>
          ) : null
        }
      />
    </View>
  );
};

export default SearchUsersScreen;

/* ============================
   STYLES
============================ */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.base,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    height: 44,
    marginBottom: theme.spacing.md,
  },
  input: {
    flex: 1,
    marginHorizontal: theme.spacing.sm,
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.base,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
  },
  userEmail: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: theme.colors.textSecondary,
  },
  error: {
    color: theme.colors.error,
    marginVertical: 10,
    textAlign: 'center',
  },
});
