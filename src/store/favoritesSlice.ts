import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song } from '../api/types';

interface FavoritesState {
  songs: Song[];
}

const initialState: FavoritesState = {
  songs: [],
};

const slice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite(state, action: PayloadAction<Song>) {
      if (!state.songs.find(s => s.id === action.payload.id)) {
        state.songs.push(action.payload);
      }
    },
    removeFavorite(state, action: PayloadAction<string>) {
      state.songs = state.songs.filter(s => s.id !== action.payload);
    },
  },
});

export const { addFavorite, removeFavorite } = slice.actions;
export default slice.reducer;
