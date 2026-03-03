import { configureStore } from '@reduxjs/toolkit';
import themeReducer from './themeSlice';
import searchReducer from './searchSlice';
import playerReducer from './playerSlice';
import favoritesReducer from './favoritesSlice';

const store = configureStore({
  reducer: {
    theme: themeReducer,
    search: searchReducer,
    player: playerReducer,
    favorites: favoritesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
