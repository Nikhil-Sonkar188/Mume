import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface QueueSong {
    id: string;
    title: string;
    artist: string;
    image: string;
    duration: number;
    downloadUrl?: any[];  // Add support for audio URLs
}

interface QueueState {
    songs: QueueSong[];
    currentIndex: number;
}

const initialState: QueueState = {
    songs: [],
    currentIndex: -1,
};

const queueSlice = createSlice({
    name: 'queue',
    initialState,
    reducers: {
        addToQueue(state, action: PayloadAction<QueueSong>) {
            state.songs.push(action.payload);
            // Don't auto-set currentIndex when adding to an empty queue
            // It should remain -1 until we actually start playing from the queue
            // This way, when the current song finishes, nextIndex = -1 + 1 = 0 (first queued song)
        },
        removeFromQueue(state, action: PayloadAction<number>) {
            state.songs.splice(action.payload, 1);
            if (state.currentIndex >= state.songs.length) {
                state.currentIndex = Math.max(-1, state.songs.length - 1);
            }
        },
        clearQueue(state) {
            state.songs = [];
            state.currentIndex = -1;
        },
        setCurrentQueueIndex(state, action: PayloadAction<number>) {
            state.currentIndex = action.payload;
        },
        reorderQueue(state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) {
            const { fromIndex, toIndex } = action.payload;
            const [movedSong] = state.songs.splice(fromIndex, 1);
            state.songs.splice(toIndex, 0, movedSong);
        },
    },
});

export const { addToQueue, removeFromQueue, clearQueue, setCurrentQueueIndex, reorderQueue } = queueSlice.actions;
export default queueSlice.reducer;
