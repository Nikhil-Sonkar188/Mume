import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import store from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { loadTheme } from './src/store/themeSlice';
import { useAudioUrlLoading } from './src/store/hooks/useAudioUrlLoading';
import { useAudioPlayback } from './src/store/hooks/useAudioPlayback';
import { useLoadDownloads } from './src/store/hooks/useLoadDownloads';

// small inner component used to kick off async initialization
function AppInit() {
  useEffect(() => {
    store.dispatch(loadTheme());
  }, []);
  
  // Load downloads from storage on app start
  useLoadDownloads();
  
  // Use global audio URL loading hook to support playing songs from any screen
  useAudioUrlLoading();
  
  // Use global audio playback hook to handle actual sound playback globally
  useAudioPlayback();
  
  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppInit />
    </Provider>
  );
}

