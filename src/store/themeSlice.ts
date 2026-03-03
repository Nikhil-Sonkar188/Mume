import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'IS_DARK_THEME';

interface ThemeState {
  isDark: boolean;
}

const initialState: ThemeState = {
  isDark: false,
};

// thunk to load saved theme preference
export const loadTheme = createAsyncThunk('theme/load', async () => {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  return value === 'true';
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggle(state) {
      state.isDark = !state.isDark;
      AsyncStorage.setItem(STORAGE_KEY, state.isDark ? 'true' : 'false').catch(() => {});
    },
    setDark(state, action: PayloadAction<boolean>) {
      state.isDark = action.payload;
      AsyncStorage.setItem(STORAGE_KEY, state.isDark ? 'true' : 'false').catch(() => {});
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadTheme.fulfilled, (state, action) => {
      state.isDark = action.payload;
    });
  },
});

export const { toggle, setDark } = themeSlice.actions;
export default themeSlice.reducer;
