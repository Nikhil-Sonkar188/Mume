import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song } from '../api/types';
import { getSongDurationInSeconds, getBestImageUrl } from '../utils/audioHelper';

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  isFavorite: boolean;
}

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  isFavorite: false,
};

const slice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    setSong(state, action: PayloadAction<Song>) {
      state.currentSong = action.payload;
      state.currentTime = 0;
      state.isPlaying = false;
      state.isFavorite = false;
    },
    togglePlay(state) {
      state.isPlaying = !state.isPlaying;
    },
    setTime(state, action: PayloadAction<number>) {
      state.currentTime = action.payload;
    },
    seek(state, action: PayloadAction<number>) {
      if (state.currentSong) {
        const duration = getSongDurationInSeconds(state.currentSong.duration);
        state.currentTime = Math.max(0, Math.min(duration, action.payload));
      }
    },
    toggleFavorite(state) {
      state.isFavorite = !state.isFavorite;
    },
  },
});

export const { setSong, togglePlay, setTime, seek, toggleFavorite } = slice.actions;
export default slice.reducer;
