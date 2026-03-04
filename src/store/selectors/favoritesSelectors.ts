import { RootState } from '../index';
import { createSelector } from '@reduxjs/toolkit';

// Base selector
export const selectFavoritesState = (state: RootState) => state.favorites;

// Memoized selectors
export const selectFavoriteSongs = createSelector(
  [selectFavoritesState],
  (favorites) => favorites.songs
);

// Derived selectors
export const selectFavoritesCount = createSelector(
  [selectFavoriteSongs],
  (songs) => songs.length
);

export const selectIsSongFavorite = createSelector(
  [selectFavoriteSongs, (_: RootState, songId: string) => songId],
  (songs, songId) => songs.some(s => s.id === songId)
);

export const selectFavoriteSongById = createSelector(
  [selectFavoriteSongs, (_: RootState, songId: string) => songId],
  (songs, songId) => songs.find(s => s.id === songId)
);

export const selectHasFavorites = createSelector(
  [selectFavoriteSongs],
  (songs) => songs.length > 0
);
