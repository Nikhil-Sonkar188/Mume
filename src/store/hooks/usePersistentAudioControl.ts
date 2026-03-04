import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './index';
import { togglePlay } from '../playerSlice';
import AudioManager from '../../utils/audioManager';

/**
 * Hook for persistent audio control
 * Works even when Full Player component is unmounted
 * Used by MiniPlayer to control playback globally
 */
export const usePersistentAudioControl = () => {
  const dispatch = useAppDispatch();
  const audioManager = AudioManager.getInstance();
  const isPlaying = useAppSelector((state) => state.player.isPlaying);
  const currentAudioUrl = useAppSelector((state) => state.player.currentAudioUrl);

  /**
   * Toggle play/pause with persistent audio handling
   * If sound exists globally, pause/play it directly
   * Always dispatch to Redux to keep state in sync
   */
  const togglePlayPersistent = useCallback(() => {
    console.log('[usePersistentAudioControl] Toggle play/pause called');
    console.log('[usePersistentAudioControl] Current Audio URL:', currentAudioUrl ? 'SET' : 'NULL');
    console.log('[usePersistentAudioControl] isPlaying:', isPlaying);

    // Get the managed sound if it exists for current URL
    const managedSound = audioManager.getCurrentSound();
    
    if (managedSound && currentAudioUrl) {
      console.log('[usePersistentAudioControl] Found managed sound, controlling directly');
      try {
        if (isPlaying) {
          // Currently playing, so pause it
          console.log('[usePersistentAudioControl] Pausing managed sound');
          managedSound.pause(() => {
            console.log('[usePersistentAudioControl] Pause callback');
          });
        } else {
          // Currently paused, so play it
          console.log('[usePersistentAudioControl] Playing managed sound');
          managedSound.play((success: boolean) => {
            if (success) {
              console.log('[usePersistentAudioControl] Play success');
            } else {
              console.warn('[usePersistentAudioControl] Play failed');
            }
          });
        }
      } catch (error) {
        console.error('[usePersistentAudioControl] Error controlling sound:', error);
      }
    } else {
      console.log('[usePersistentAudioControl] No managed sound, will handle in Full Player when it mounts');
    }

    // Always dispatch to Redux to keep state consistent
    dispatch(togglePlay());
  }, [dispatch, isPlaying, currentAudioUrl, audioManager]);

  return {
    togglePlayPersistent,
  };
};
