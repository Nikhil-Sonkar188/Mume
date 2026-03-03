import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import store from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { loadTheme } from './src/store/themeSlice';



// small inner component used to kick off async initialization
function AppInit() {
  useEffect(() => {
    store.dispatch(loadTheme());
  }, []);
  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppInit />
    </Provider>
  );
}

