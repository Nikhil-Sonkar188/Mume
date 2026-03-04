// Base Redux hooks
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../index';

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Custom hooks
export { usePlayerControl } from './usePlayerControl';
export { usePlayerAudio } from './usePlayerAudio';
export { usePlayerFavorites } from './usePlayerFavorites';
