import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song } from '../api/types';
import { getSongDurationInSeconds, getBestImageUrl } from '../utils/audioHelper';
import {
  loadAudioByNetwork,
  loadAudioByQuality,
  fetchAvailableQualities,
} from './thunks/playerThunks';

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  isFavorite: boolean;
  currentAudioUrl?: string | null;
  currentQuality?: string; // Track current audio quality (12kbps, 48kbps, 96kbps, 160kbps, 320kbps)
  availableQualities?: string[]; // Available qualities for current song
  isLoadingAudio: boolean;
  audioError: string | null;
}

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  isFavorite: false,
  currentAudioUrl: null,
  currentQuality: undefined,
  availableQualities: [],
  isLoadingAudio: false,
  audioError: null,
};

const slice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    setSong(state, action: PayloadAction<Song>) {
      console.log('[playerSlice] setSong called with:', action.payload.title);
      state.currentSong = action.payload;
      state.currentTime = 0;
      // Don't reset isPlaying - caller will set it explicitly if needed
      state.isFavorite = false;
      state.currentAudioUrl = null;
      state.currentQuality = undefined;
      state.availableQualities = [];
      state.audioError = null;
    },
    setActiveAudioUrl(state, action: PayloadAction<string | null>) {
      state.currentAudioUrl = action.payload;
    },
    setCurrentQuality(state, action: PayloadAction<string>) {
      state.currentQuality = action.payload;
    },
    setAvailableQualities(state, action: PayloadAction<string[]>) {
      state.availableQualities = action.payload;
    },
    togglePlay(state) {
      console.log('[playerSlice] togglePlay called, before:', state.isPlaying);
      state.isPlaying = !state.isPlaying;
      console.log('[playerSlice] togglePlay after:', state.isPlaying);
    },
    setIsPlaying(state, action: PayloadAction<boolean>) {
      console.log('[playerSlice] setIsPlaying called with:', action.payload);
      state.isPlaying = action.payload;
      console.log('[playerSlice] setIsPlaying result:', state.isPlaying);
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
    clearAudioError(state) {
      state.audioError = null;
    },
    skipSong(state) {
      // Reset playback state for next song
      state.currentTime = 0;
      state.isPlaying = true;
      state.currentAudioUrl = null;
      state.currentQuality = undefined;
      state.audioError = null;
      console.log('[playerSlice] Skip song - reset to next');
    },
    resetPlayback(state) {
      // Reset current time and prepare for new playback
      state.currentTime = 0;
      state.currentAudioUrl = null;
      state.currentQuality = undefined;
      state.audioError = null;
    },
  },
  extraReducers: (builder) => {
    // Load Audio by Network
    builder.addCase(loadAudioByNetwork.pending, (state) => {
      state.isLoadingAudio = true;
      state.audioError = null;
    });
    builder.addCase(loadAudioByNetwork.fulfilled, (state, action) => {
      state.isLoadingAudio = false;
      state.currentAudioUrl = action.payload.url;
      state.currentQuality = action.payload.quality;
    });
    builder.addCase(loadAudioByNetwork.rejected, (state, action) => {
      state.isLoadingAudio = false;
      state.audioError = action.payload as string;
    });

    // Load Audio by Quality
    builder.addCase(loadAudioByQuality.pending, (state) => {
      state.isLoadingAudio = true;
      state.audioError = null;
    });
    builder.addCase(loadAudioByQuality.fulfilled, (state, action) => {
      state.isLoadingAudio = false;
      state.currentAudioUrl = action.payload.url;
      state.currentQuality = action.payload.quality;
    });
    builder.addCase(loadAudioByQuality.rejected, (state, action) => {
      state.isLoadingAudio = false;
      state.audioError = action.payload as string;
    });

    // Fetch Available Qualities
    builder.addCase(fetchAvailableQualities.fulfilled, (state, action) => {
      state.availableQualities = action.payload;
    });
  },
});

export const { setSong, setActiveAudioUrl, setCurrentQuality, setAvailableQualities, togglePlay, setIsPlaying, setTime, seek, toggleFavorite, clearAudioError, skipSong, resetPlayback } = slice.actions;
export default slice.reducer;
