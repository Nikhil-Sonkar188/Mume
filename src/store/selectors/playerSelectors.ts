import { RootState } from '../index';
import { createSelector } from '@reduxjs/toolkit';

// Base selectors
export const selectPlayerState = (state: RootState) => state.player;

// Memoized selectors
export const selectCurrentSong = createSelector(
  [selectPlayerState],
  (player) => player.currentSong
);

export const selectIsPlaying = createSelector(
  [selectPlayerState],
  (player) => player.isPlaying
);

export const selectCurrentTime = createSelector(
  [selectPlayerState],
  (player) => player.currentTime
);

export const selectIsFavorite = createSelector(
  [selectPlayerState],
  (player) => player.isFavorite
);

export const selectCurrentAudioUrl = createSelector(
  [selectPlayerState],
  (player) => player.currentAudioUrl
);

export const selectCurrentQuality = createSelector(
  [selectPlayerState],
  (player) => player.currentQuality
);

export const selectAvailableQualities = createSelector(
  [selectPlayerState],
  (player) => player.availableQualities
);

// Combined selector for all player data
export const selectAllPlayerData = createSelector(
  [selectPlayerState],
  (player) => ({
    currentSong: player.currentSong,
    isPlaying: player.isPlaying,
    currentTime: player.currentTime,
    isFavorite: player.isFavorite,
    currentAudioUrl: player.currentAudioUrl,
    currentQuality: player.currentQuality,
    availableQualities: player.availableQualities,
  })
);

// Derived selectors
export const selectIsAudioLoaded = createSelector(
  [selectCurrentAudioUrl],
  (url) => !!url
);

export const selectPlayerProgress = createSelector(
  [selectCurrentTime, selectCurrentSong],
  (currentTime, song) => {
    if (!song) return 0;
    const durationNum = typeof song.duration === 'string' ? parseInt(song.duration, 10) : (song.duration || 0);
    return durationNum > 0 ? (currentTime / durationNum) * 100 : 0;
  }
);
