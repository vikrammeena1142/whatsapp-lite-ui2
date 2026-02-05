import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import theme from '../constants/theme';
import type { AvatarProps } from '../types';

const Avatar: React.FC<AvatarProps> = ({
  uri,
  name = '',
  size = theme.sizes.avatar.md,
  online = false,
  style,
}) => {
  // Generate initials from name
  const getInitials = () => {
    if (!name) return '?';
    const words = name.trim().split(' ');
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Generate gradient colors based on name
  const getGradientColors = () => {
    const colors = [
      ['#667eea', '#764ba2'],
      ['#f093fb', '#f5576c'],
      ['#4facfe', '#00f2fe'],
      ['#43e97b', '#38f9d7'],
      ['#fa709a', '#fee140'],
      ['#30cfd0', '#330867'],
      ['#a8edea', '#fed6e3'],
      ['#ff9a9e', '#fecfef'],
    ];

    const index = name.length % colors.length;
    return colors[index];
  };

  const avatarSize = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const onlineIndicatorSize = {
    width: size * 0.25,
    height: size * 0.25,
    borderRadius: (size * 0.25) / 2,
    borderWidth: size * 0.05,
  };

  return (
    <View style={[styles.container, style]}>
      {uri ? (
        <Image source={{ uri }} style={[styles.image, avatarSize]} />
      ) : (
        <LinearGradient
          colors={getGradientColors()}
          style={[styles.gradient, avatarSize]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: size * 0.4, lineHeight: size * 0.4 },
            ]}
          >
            {getInitials()}
          </Text>
        </LinearGradient>
      )}

      {online && (
        <View
          style={[
            styles.onlineIndicator,
            onlineIndicatorSize,
            { bottom: size * 0.05, right: size * 0.05 },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: theme.colors.backgroundTertiary,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: theme.typography.fontWeight.bold,
    textAlign: 'center',
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: theme.colors.online,
    borderColor: theme.colors.background,
  },
});

export default Avatar;