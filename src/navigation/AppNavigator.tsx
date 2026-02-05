import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

import { useAuthStore } from '../stores/authStore';
import { setupChatSocketListeners, cleanupChatSocketListeners } from '../stores/chatStore';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ChatsListScreen from '../screens/ChatsListScreen';
import ChatScreen from '../screens/ChatScreen';

import theme from '../constants/theme';
import type { RootStackParamList } from '../types';
import SearchUsersScreen from '../screens/SearchUserScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const { isAuthenticated } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  // App initialization
  useEffect(() => {
    const init = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsReady(true);
    };
    init();
  }, []);

  // Socket lifecycle
  useEffect(() => {
    if (isAuthenticated) {
      setupChatSocketListeners();
    }

    return () => {
      cleanupChatSocketListeners?.();
    };
  }, [isAuthenticated]);

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'fade',
        }}
      >
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="ChatsList" component={ChatsListScreen} />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{
                animation: 'slide_from_right',
              }}

            />
<Stack.Screen
  name="SearchUsers"
  component={SearchUsersScreen}
  options={{ presentation: 'modal' }}
/>


          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
});

export default AppNavigator;
