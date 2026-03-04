import { RootState } from '../index';

export const selectQueueSongs = (state: RootState) => state.queue.songs;
export const selectCurrentQueueIndex = (state: RootState) => state.queue.currentIndex;
export const selectIsQueueEmpty = (state: RootState) => state.queue.songs.length === 0;
export const selectUpcomingSongs = (state: RootState) => {
    const { songs, currentIndex } = state.queue;
    if (currentIndex < 0 || currentIndex >= songs.length - 1) {
        return [];
    }
    return songs.slice(currentIndex + 1);
};
