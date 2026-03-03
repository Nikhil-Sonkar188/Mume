import React, { useState } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/ThemeContext';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import Foundation from '@expo/vector-icons/Foundation';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import HomeScreen from '../screen/HomeScreen';
import FavoritesScreen from '../screen/FavoritesScreen';
import PlaylistScreen from '../screen/PlaylistScreen';
import SettingsScreen from '../screen/SettingsScreen';
import Search from '../components/Search';
import AlbumDetailsScreen from '../components/Album_details';
import Player from '../components/player';
import { SafeAreaView } from 'react-native-safe-area-context';

const Stack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
``
function HomeStack() {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />

      </Stack.Navigator>
    </SafeAreaView>
  );
}

function MainContent() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<'Home' | 'Favorites' | 'Playlist' | 'Settings'>('Home');

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeStack />;
      case 'Favorites':
        return <FavoritesScreen />;
      case 'Playlist':
        return <PlaylistScreen />;
      case 'Settings':
        return <SettingsScreen />;
    }
  };

  return (
    <>
      <View style={[styles.content, { backgroundColor: isDark ? '#181A20' : '#fff' }]}>
        {renderContent()}
      </View>
      <View style={[styles.tabBar, { backgroundColor: isDark ? '#181A20' : '#fff' }]}>
        <TabButton
          label="Home"
          iconName="home"
          iconType="Foundation"
          active={activeTab === 'Home'}
          onPress={() => setActiveTab('Home')}
          isDark={isDark}
        />
        <TabButton
          label="Favorites"
          iconName="favorite"
          iconType="MaterialIcons"
          active={activeTab === 'Favorites'}
          onPress={() => setActiveTab('Favorites')}
          isDark={isDark}
        />
        <TabButton
          label="Playlist"
          iconName="music-note"
          iconType="MaterialIcons"
          active={activeTab === 'Playlist'}
          onPress={() => setActiveTab('Playlist')}
          isDark={isDark}
        />
        <TabButton
          label="Settings"
          iconName="settings"
          iconType="MaterialIcons"
          active={activeTab === 'Settings'}
          onPress={() => setActiveTab('Settings')}
          isDark={isDark}
        />
      </View>
    </>
  );
}

export default function AppNavigator() {
  const { isDark } = useTheme();
  const navigationTheme = isDark ? DarkTheme : DefaultTheme;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <RootStack.Screen name="MainContent" component={MainContent} />
          <RootStack.Screen name="Search" component={Search} />
          <RootStack.Screen name="AlbumDetails" component={AlbumDetailsScreen} />
          <RootStack.Screen name="Player" component={Player} />
        </RootStack.Navigator>
      </NavigationContainer>
    </>
  );
}

const TabButton = ({ label, iconName, iconType, active, onPress, isDark }: { label: string; iconName: string; iconType: 'Foundation' | 'MaterialIcons'; active: boolean; onPress: () => void; isDark: boolean; }) => {
  const iconColor = active ? '#FF8216' : 'gray';
  const textColor = active ? '#FF8216' : 'gray';

  return (
    <TouchableOpacity style={styles.tabButton} onPress={onPress}>
      {iconType === 'Foundation' ? (
        <Foundation name={iconName as any} size={24} color={iconColor} />
      ) : (
        <MaterialIcons name={iconName as any} size={24} color={iconColor} />
      )}
      <Text style={{ color: textColor, fontSize: 12, marginTop: 4 }}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
  },
});
