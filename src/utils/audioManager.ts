import Sound from 'react-native-sound';

/**
 * Global Audio Manager
 * Maintains a single Sound instance across the app
 * Prevents duplicate sounds and manages playback globally
 */

interface AudioInstance {
  sound: Sound | null;
  url: string | null;
  isPlaying: boolean;
}

class AudioManager {
  private static instance: AudioManager;
  private audio: AudioInstance = {
    sound: null,
    url: null,
    isPlaying: false,
  };

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Get the current Sound object if it exists and URL matches
   */
  getSound(url: string): Sound | null {
    if (this.audio.sound && this.audio.url === url) {
      console.log('[AudioManager] Returning existing sound for URL:', url.substring(0, 50));
      return this.audio.sound;
    }
    return null;
  }

  /**
   * Set a new Sound object
   */
  setSound(sound: Sound | null, url: string | null): void {
    if (sound) {
      console.log('[AudioManager] Setting new sound for URL:', url?.substring(0, 50) || 'null');
    } else {
      console.log('[AudioManager] Clearing sound');
    }
    
    // Release old sound if URL changed
    if (this.audio.sound && url !== this.audio.url) {
      console.log('[AudioManager] URL changed, releasing old sound');
      try {
        this.audio.sound.release();
      } catch (e) {
        console.warn('[AudioManager] Error releasing old sound:', e);
      }
    }

    this.audio.sound = sound;
    this.audio.url = url;
  }

  /**
   * Get current sound
   */
  getCurrentSound(): Sound | null {
    return this.audio.sound;
  }

  /**
   * Get current URL
   */
  getCurrentUrl(): string | null {
    return this.audio.url;
  }

  /**
   * Set playing state (for tracking)
   */
  setIsPlaying(isPlaying: boolean): void {
    this.audio.isPlaying = isPlaying;
  }

  /**
   * Get playing state
   */
  getIsPlaying(): boolean {
    return this.audio.isPlaying;
  }

  /**
   * Clear everything
   */
  clear(): void {
    if (this.audio.sound) {
      try {
        this.audio.sound.release();
      } catch (e) {
        console.warn('[AudioManager] Error releasing sound on clear:', e);
      }
    }
    this.audio = {
      sound: null,
      url: null,
      isPlaying: false,
    };
  }
}

export default AudioManager;
