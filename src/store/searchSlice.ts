import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SearchState {
  recent: string[];
  results: any[];
}

const STORAGE_KEY = 'recentSearches';

const initialState: SearchState = {
  recent: [],
  results: [],
};

export const loadRecentSearches = createAsyncThunk('search/loadRecent', async () => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved) as string[];
  }
  return [] as string[];
});

// when called from component we can pass latest array, or we call inside reducers as a side effect
export const saveRecentSearches = createAsyncThunk('search/saveRecent', async (recent: string[]) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  return recent;
});

const slice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setResults(state, action: PayloadAction<any[]>) {
      state.results = action.payload;
    },
    addRecent(state, action: PayloadAction<string>) {
      // keep unique and prepend
      const query = action.payload;
      state.recent = [query, ...state.recent.filter(q => q !== query)];
    },
    clearRecent(state) {
      state.recent = [];
    },
    removeRecent(state, action: PayloadAction<number>) {
      state.recent.splice(action.payload, 1);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadRecentSearches.fulfilled, (state, action) => {
      state.recent = action.payload;
    });
    builder.addCase(saveRecentSearches.fulfilled, (_state, action) => {
      // nothing to do; persistence only
    });
  },
});

export const { setResults, addRecent, clearRecent, removeRecent } = slice.actions;
export default slice.reducer;
