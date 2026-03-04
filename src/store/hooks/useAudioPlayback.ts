import { useEffect, useRef, useState } from 'react';
import { useAppSelector, useAppDispatch } from './index';
import Sound from 'react-native-sound';
import AudioManager from '../../utils/audioManager';

/**
 * Hook for persistent audio playback management
 * Runs even when Player component is unmounted
 * Creates and manages Sound objects globally
 * Handles play/pause state synchronization with auto-play logic
 */
export const useAudioPlayback = () => {
  const dispatch = useAppDispatch();
  const currentAudioUrl = useAppSelector((state) => state.player.currentAudioUrl);
  const isPlaying = useAppSelector((state) => state.player.isPlaying);
  const currentTime = useAppSelector((state) => state.player.currentTime);
  const currentSong = useAppSelector((state) => state.player.currentSong);
  
  const [soundLoaded, setSoundLoaded] = useState(false);
  const soundRef = useRef<any>(null);
  const audioManager = AudioManager.getInstance();
  const currentPlayStateRef = useRef<boolean>(false);
  const initializedUrlRef = useRef<string | null>(null);
  const autoPlayedRef = useRef<string | null>(null);

  // Load audio when URL changes - create Sound object if not already created
  useEffect(() => {
    if (!currentAudioUrl) {
      console.log('[useAudioPlayback] No audio URL, skipping sound creation');
      setSoundLoaded(false);
      return;
    }

    console.log('[useAudioPlayback] Audio URL changed:', currentAudioUrl.substring(0, 50));
    setSoundLoaded(false);
    
    // Check if AudioManager already has a sound for this URL
    const existingSound = audioManager.getSound(currentAudioUrl);
    if (existingSound) {
      console.log('[useAudioPlayback] Found existing sound in AudioManager');
      soundRef.current = existingSound;
      initializedUrlRef.current = currentAudioUrl;
      setSoundLoaded(true);
      return;
    }

    // Check if soundRef already points to this URL
    if (soundRef.current && audioManager.getCurrentUrl() === currentAudioUrl) {
      console.log('[useAudioPlayback] Sound already loaded for current URL');
      initializedUrlRef.current = currentAudioUrl;
      setSoundLoaded(true);
      return;
    }

    // Create new Sound object
    console.log('[useAudioPlayback] Creating new Sound object for URL:', currentAudioUrl.substring(0, 50));
    try {
      const newSound = new Sound(
        currentAudioUrl,
        '',
        (error: any) => {
          if (error) {
            console.error('[useAudioPlayback] Error loading sound:', error);
            setSoundLoaded(false);
            return;
          }
          
          console.log('[useAudioPlayback] Sound loaded successfully!');
          try {
            const dur = newSound.getDuration();
            console.log('[useAudioPlayback] Song duration:', dur);
            
            // Restore position if needed
            if (initializedUrlRef.current !== currentAudioUrl && currentTime > 0) {
              newSound.setCurrentTime(currentTime);
              console.log('[useAudioPlayback] Restored position to:', currentTime);
            }
            
            setSoundLoaded(true);
            console.log('[useAudioPlayback] ✓ Sound marked as loaded and ready');
          } catch (e) {
            console.error('[useAudioPlayback] Error in sound callback:', e);
            setSoundLoaded(true);
          }
        }
      );
      
      soundRef.current = newSound;
      audioManager.setSound(newSound, currentAudioUrl);
      initializedUrlRef.current = currentAudioUrl;
      
      console.log('[useAudioPlayback] Sound object created');
    } catch (e) {
      console.error('[useAudioPlayback] Exception creating Sound:', e);
      setSoundLoaded(false);
    }
  }, [currentAudioUrl, currentSong?.id]);

  // Auto-play effect: When sound is loaded and isPlaying is true, start playback
  useEffect(() => {
    console.log('[useAudioPlayback] Auto-play effect triggered:', {
      hasSoundRef: !!soundRef.current,
      soundLoaded,
      isPlaying,
      currentSongId: currentSong?.id,
      autoPlayedRef: autoPlayedRef.current
    });

    // If all conditions met AND we haven't already played this song
    if (soundRef.current && soundLoaded && isPlaying && currentSong?.id) {
      if (autoPlayedRef.current !== currentSong.id) {
        console.log('[useAudioPlayback] Conditions met for auto-play, calling sound.play()');
        autoPlayedRef.current = currentSong.id;
        
        try {
          // Small delay to ensure sound is fully ready
          setTimeout(() => {
            if (soundRef.current && typeof soundRef.current.play === 'function') {
              console.log('[useAudioPlayback] Calling sound.play() now');
              currentPlayStateRef.current = true;  // Set immediately when play is called
              soundRef.current.play((success: boolean) => {
                console.log('[useAudioPlayback] sound.play() callback returned, success:', success);
                if (success) {
                  console.log('[useAudioPlayback] ✓✓ Audio PLAYING!');
                } else {
                  console.warn('[useAudioPlayback] ✗ sound.play() returned false');
                }
              });
            }
          }, 100);
        } catch (err) {
          console.error('[useAudioPlayback] Error calling play:', err);
        }
      } else {
        console.log('[useAudioPlayback] Already played this song, skipping');
      }
    } else {
      console.log('[useAudioPlayback] Auto-play conditions not met');
    }
  }, [soundLoaded, isPlaying, currentSong?.id]);

  // Handle pause when isPlaying becomes false
  useEffect(() => {
    if (!soundRef.current) {
      console.log('[useAudioPlayback] No sound ref to pause');
      return;
    }
    
    console.log('[useAudioPlayback] Pause effect triggered:', {
      isPlaying,
      currentPlayStateRef: currentPlayStateRef.current
    });

    if (!isPlaying) {
      console.log('[useAudioPlayback] Pause requested, attempting to pause sound');
      try {
        if (typeof soundRef.current.pause === 'function') {
          soundRef.current.pause();
          currentPlayStateRef.current = false;
          console.log('[useAudioPlayback] ✓ Audio paused successfully');
        }
      } catch (err) {
        console.error('[useAudioPlayback] Error pausing:', err);
      }
    }
  }, [isPlaying]);
};


