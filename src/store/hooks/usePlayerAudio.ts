import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './index';
import {
  loadAudioByNetwork,
  loadAudioByQuality,
  fetchAvailableQualities,
} from '../thunks/playerThunks';
import { Song } from '../../api/types';
import {
  selectCurrentAudioUrl,
  selectCurrentQuality,
  selectAvailableQualities,
  selectCurrentSong,
} from '../selectors';

interface AudioLoadState {
  isLoadingAudio: boolean;
  audioError: string | null;
}

/**
 * Custom hook for audio loading and quality management
 * Handles loading audio by network speed or specific quality
 * Separates audio loading logic from component
 */
export const usePlayerAudio = () => {
  const dispatch = useAppDispatch();
  const currentAudioUrl = useAppSelector(selectCurrentAudioUrl);
  const currentQuality = useAppSelector(selectCurrentQuality);
  const availableQualities = useAppSelector(selectAvailableQualities);
  const currentSong = useAppSelector(selectCurrentSong);
  
  const isLoadingAudio = useAppSelector((state) => state.player.isLoadingAudio);
  const audioError = useAppSelector((state) => state.player.audioError);

  /**
   * Load audio based on network speed (automatic quality selection)
   */
  const loadAudioByNetworkSpeed = useCallback(
    async (song: Song) => {
      try {
        console.log('[hook] Loading audio by network speed for song:', song.id);
        await dispatch(loadAudioByNetwork(song)).unwrap();
        return true;
      } catch (error) {
        console.error('[hook] Failed to load audio by network:', error);
        return false;
      }
    },
    [dispatch]
  );

  /**
   * Load audio for a specific quality level
   */
  const loadAudioBySpecificQuality = useCallback(
    async (song: Song, quality: string) => {
      try {
        console.log('[hook] Loading audio with quality:', quality);
        await dispatch(loadAudioByQuality({ song, quality })).unwrap();
        return true;
      } catch (error) {
        console.error('[hook] Failed to load audio by quality:', error);
        return false;
      }
    },
    [dispatch]
  );

  /**
   * Get available qualities for current song
   */
  const getAvailableQualitiesForSong = useCallback(
    async (song: Song) => {
      try {
        console.log('[hook] Fetching available qualities');
        await dispatch(fetchAvailableQualities(song)).unwrap();
        return true;
      } catch (error) {
        console.error('[hook] Failed to fetch qualities:', error);
        return false;
      }
    },
    [dispatch]
  );

  return {
    // State
    currentAudioUrl,
    currentQuality,
    availableQualities,
    currentSong,
    isLoadingAudio,
    audioError,

    // Actions
    loadAudioByNetworkSpeed,
    loadAudioBySpecificQuality,
    getAvailableQualitiesForSong,
  };
};
