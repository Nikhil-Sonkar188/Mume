import { createAsyncThunk } from '@reduxjs/toolkit';
import { Song } from '../../api/types';
import {
  selectAudioUrlByNetwork,
  selectAudioUrlByQuality,
  getAvailableQualities,
} from '../../utils/audioHelper';

/**
 * Async thunk to load audio URL based on network speed
 * This handles the business logic of quality selection and audio URL loading
 */
export const loadAudioByNetwork = createAsyncThunk(
  'player/loadAudioByNetwork',
  async (song: Song, { rejectWithValue }) => {
    try {
      if (!song) {
        return rejectWithValue('No song provided');
      }

      console.log('[Thunk] Loading audio by network for song:', song.id);
      
      const result = await selectAudioUrlByNetwork(song);
      
      if (!result.url) {
        return rejectWithValue('No audio URL available');
      }

      return {
        url: result.url,
        quality: result.quality,
        speed: result.speed,
      };
    } catch (error) {
      console.error('[Thunk] Error loading audio by network:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load audio');
    }
  }
);

/**
 * Async thunk to load audio URL for a specific quality
 * Allows users to manually select quality
 */
export const loadAudioByQuality = createAsyncThunk(
  'player/loadAudioByQuality',
  async (
    { song, quality }: { song: Song; quality: string },
    { rejectWithValue }
  ) => {
    try {
      if (!song) {
        return rejectWithValue('No song provided');
      }

      console.log('[Thunk] Loading audio with quality:', quality, 'for song:', song.id);

      const url = selectAudioUrlByQuality(song, quality);

      if (!url) {
        return rejectWithValue(`No audio URL available for quality: ${quality}`);
      }

      return {
        url,
        quality,
      };
    } catch (error) {
      console.error('[Thunk] Error loading audio by quality:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load audio');
    }
  }
);

/**
 * Async thunk to get available qualities for a song
 */
export const fetchAvailableQualities = createAsyncThunk(
  'player/fetchAvailableQualities',
  async (song: Song, { rejectWithValue }) => {
    try {
      if (!song) {
        return rejectWithValue('No song provided');
      }

      console.log('[Thunk] Fetching available qualities for song:', song.id);

      const qualities = getAvailableQualities(song);

      return qualities;
    } catch (error) {
      console.error('[Thunk] Error fetching available qualities:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch qualities');
    }
  }
);
