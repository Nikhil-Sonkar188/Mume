import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import Home from './HomeScreen/option';
import Header from '../components/Header';


export default function HomeScreen() {
  const { theme } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background}}>
      <Header/>
      <Home />
    </View>
  );
}
