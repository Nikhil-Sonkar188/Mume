import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DownloadStatus = 'idle' | 'downloading' | 'completed' | 'failed';

interface DownloadedSong {
  id: string;
  title: string;
  artist: string;
  image: string;
  duration: number;
  downloadUrl?: any[];
  filePath?: string;
  status: DownloadStatus;
  progress: number; // 0-100
  downloadedAt: number;
  error?: string;
}

interface DownloadsState {
  songs: DownloadedSong[];
  loaded: boolean;
}

const initialState: DownloadsState = {
  songs: [],
  loaded: false,
};

// Async thunk to load downloads from AsyncStorage
export const loadDownloadsFromStorage = createAsyncThunk(
  'downloads/loadFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      const stored = await AsyncStorage.getItem('downloads');
      if (stored) {
        const songs = JSON.parse(stored);
        console.log('[DownloadsSlice] Loaded downloads from AsyncStorage:', songs.length, 'songs');
        return songs as DownloadedSong[];
      }
      return [] as DownloadedSong[];
    } catch (error) {
      console.error('[DownloadsSlice] Error loading downloads:', error);
      return rejectWithValue('Failed to load downloads');
    }
  }
);

// Helper function to save downloads to AsyncStorage
const saveDownloadsToStorage = async (songs: DownloadedSong[]) => {
  try {
    await AsyncStorage.setItem('downloads', JSON.stringify(songs));
    console.log('[DownloadsSlice] Saved downloads to AsyncStorage');
  } catch (error) {
    console.error('[DownloadsSlice] Error saving downloads:', error);
  }
};

const downloadsSlice = createSlice({
  name: 'downloads',
  initialState,
  reducers: {
    addDownloadedSong: (state, action: PayloadAction<Omit<DownloadedSong, 'status' | 'progress'>>) => {
      const exists = state.songs.find(s => s.id === action.payload.id);
      if (!exists) {
        state.songs.push({
          ...action.payload,
          status: 'downloading',
          progress: 0,
        });
        // Save to storage
        saveDownloadsToStorage(state.songs);
      }
    },
    updateDownloadProgress: (state, action: PayloadAction<{ id: string; progress: number }>) => {
      const song = state.songs.find(s => s.id === action.payload.id);
      if (song) {
        song.progress = action.payload.progress;
        // Update status based on progress
        if (action.payload.progress < 100) {
          song.status = 'downloading';
        }
        // Save to storage
        saveDownloadsToStorage(state.songs);
      }
    },
    markSongAsDownloaded: (state, action: PayloadAction<{ id: string; filePath: string }>) => {
      const song = state.songs.find(s => s.id === action.payload.id);
      if (song) {
        song.status = 'completed';
        song.progress = 100;
        song.filePath = action.payload.filePath;
        // Save to storage
        saveDownloadsToStorage(state.songs);
      }
    },
    markDownloadFailed: (state, action: PayloadAction<{ id: string; error: string }>) => {
      const song = state.songs.find(s => s.id === action.payload.id);
      if (song) {
        song.status = 'failed';
        song.error = action.payload.error;
        // Save to storage
        saveDownloadsToStorage(state.songs);
      }
    },
    removeDownloadedSong: (state, action: PayloadAction<string>) => {
      state.songs = state.songs.filter(s => s.id !== action.payload);
      // Save to storage
      saveDownloadsToStorage(state.songs);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDownloadsFromStorage.fulfilled, (state, action) => {
        state.songs = action.payload;
        state.loaded = true;
        console.log('[DownloadsSlice] Loaded', state.songs.length, 'downloads from storage');
      })
      .addCase(loadDownloadsFromStorage.rejected, (state) => {
        state.loaded = true;
        console.warn('[DownloadsSlice] Failed to load downloads from storage, using empty state');
      });
  },
});

export const { 
  addDownloadedSong, 
  removeDownloadedSong, 
  updateDownloadProgress,
  markSongAsDownloaded,
  markDownloadFailed,
} = downloadsSlice.actions;
export default downloadsSlice.reducer;
