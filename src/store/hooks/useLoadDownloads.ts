import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { loadDownloadsFromStorage } from '../downloadsSlice';

/**
 * Hook to load downloads from AsyncStorage on app startup
 * Should be called from AppInit or root component
 */
export const useLoadDownloads = () => {
  const dispatch = useAppDispatch();
  const loaded = useAppSelector((state: any) => state.downloads.loaded);

  useEffect(() => {
    // Only load once on mount
    if (!loaded) {
      console.log('[useLoadDownloads] Loading downloads from storage...');
      dispatch(loadDownloadsFromStorage());
    }
  }, [dispatch, loaded]);

  return loaded;
};
