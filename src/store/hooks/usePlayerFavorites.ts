import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './index';
import { addFavorite, removeFavorite } from '../favoritesSlice';
import { Song } from '../../api/types';
import {
  selectIsSongFavorite,
  selectFavoritesCount,
  selectHasFavorites,
} from '../selectors';

/**
 * Custom hook for managing player favorites
 * Handles adding/removing favorites and checking favorite status
 * Separates favorite logic from component
 */
export const usePlayerFavorites = () => {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((state) => state.favorites.songs);

  const handleAddFavorite = useCallback(
    (song: Song) => {
      console.log('[hook] Adding favorite:', song.id);
      dispatch(addFavorite(song));
    },
    [dispatch]
  );

  const handleRemoveFavorite = useCallback(
    (songId: string) => {
      console.log('[hook] Removing favorite:', songId);
      dispatch(removeFavorite(songId));
    },
    [dispatch]
  );

  const toggleFavorite = useCallback(
    (song: Song) => {
      const isFavorite = favorites.some((s) => s.id === song.id);
      if (isFavorite) {
        handleRemoveFavorite(song.id);
      } else {
        handleAddFavorite(song);
      }
    },
    [favorites, handleAddFavorite, handleRemoveFavorite]
  );

  const isFavorite = useCallback(
    (songId: string) => {
      return favorites.some((s) => s.id === songId);
    },
    [favorites]
  );

  return {
    favorites,
    isFavorite,
    addFavorite: handleAddFavorite,
    removeFavorite: handleRemoveFavorite,
    toggleFavorite,
  };
};
