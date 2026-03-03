import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';


export default function PlaylistScreen() {
  const { theme } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: theme.text, fontSize: 20 }}>Playlist</Text>
    </View>
  );
}
