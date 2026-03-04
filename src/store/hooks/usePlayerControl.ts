import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './index';
import { togglePlay, setTime, seek } from '../playerSlice';
import {
  selectIsPlaying,
  selectCurrentTime,
  selectCurrentSong,
} from '../selectors';

/**
 * Custom hook for player playback control
 * Provides functions to control play/pause, seek, and time management
 * Separates playback control logic from component
 */
export const usePlayerControl = () => {
  const dispatch = useAppDispatch();
  const isPlaying = useAppSelector(selectIsPlaying);
  const currentTime = useAppSelector(selectCurrentTime);
  const currentSong = useAppSelector(selectCurrentSong);

  const handleTogglePlay = useCallback(() => {
    dispatch(togglePlay());
  }, [dispatch]);

  const handleSeek = useCallback(
    (newTime: number) => {
      dispatch(seek(newTime));
    },
    [dispatch]
  );

  const handleSetTime = useCallback(
    (time: number) => {
      dispatch(setTime(time));
    },
    [dispatch]
  );

  return {
    isPlaying,
    currentTime,
    currentSong,
    togglePlay: handleTogglePlay,
    seek: handleSeek,
    setTime: handleSetTime,
  };
};
