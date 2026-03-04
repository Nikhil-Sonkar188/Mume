import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from './index';
import { loadAudioByNetwork } from '../thunks/playerThunks';

/**
 * Hook for persistent audio URL loading
 * Runs even when Player component is unmounted
 * Ensures audio URL is loaded whenever currentSong changes
 * Used globally to support playing songs from any screen
 */
export const useAudioUrlLoading = () => {
  const dispatch = useAppDispatch();
  const currentSong = useAppSelector((state) => state.player.currentSong);
  const currentAudioUrl = useAppSelector((state) => state.player.currentAudioUrl);
  const loadedSongIdRef = useRef<string | null>(null);

  useEffect(() => {
    // If no current song, nothing to do
    if (!currentSong?.id) {
      return;
    }

    // If we've already loaded this song's URL, skip
    if (loadedSongIdRef.current === currentSong.id && currentAudioUrl) {
      console.log('[useAudioUrlLoading] Audio URL already loaded for song:', currentSong.title);
      return;
    }

    console.log('[useAudioUrlLoading] Loading audio URL for song:', currentSong.title);
    
    // Dispatch the thunk to load audio URL
    // This automatically manages isLoadingAudio state through extraReducers
    dispatch(loadAudioByNetwork(currentSong));
    
    // Mark this song as loaded
    loadedSongIdRef.current = currentSong.id;
  }, [currentSong?.id, dispatch]);
};

