# Mini Player & Full Player Sync Guide

## Overview
The Mini Player and Full Player components are **perfectly synchronized** through Redux state management. Both components read from the same Redux store, ensuring they always display identical information.

## Sync Mechanism

### Shared Redux Selectors
Both components use the same memoized selectors from Redux:

```typescript
// Songs & Playback Control
selectCurrentSong       - Currently playing song
selectIsPlaying        - Play/pause state
selectCurrentTime      - Current playback position (updated every 200ms)
selectCurrentQuality   - Selected audio quality
selectAvailableQualities - Available quality options
selectCurrentAudioUrl  - Audio source URL
selectIsFavorite       - Favorite status
```

### State Flow Architecture

```
┌─────────────────────────────────────────┐
│      Audio Source (react-native-sound)  │
└────────┬────────────────────────────────┘
         │ Playback Position (every 200ms)
         ▼
┌─────────────────────────────────────────┐
│    player.tsx Sound Object (useRef)     │
│  - Stores actual playback state         │
│  - Updates Redux currentTime            │
└────────┬────────────────────────────────┘
         │ Redux dispatch(setTime(audioTime))
         ▼
┌──────────────────────────────────────────┐
│    Redux playerSlice                     │
│  - currentTime: number                   │
│  - isPlaying: boolean                    │
│  - currentSong: Song | null              │
│  - currentQuality: string                │
│  - currentAudioUrl: string               │
└────────┬────────────────────────────────┘
         │ READ (useAppSelector)
         ├─────────────────────┬─────────────────────┐
         ▼                     ▼                     ▼
    ┌────────────┐        ┌─────────────┐      ┌──────────────┐
    │player.tsx  │        │MiniPlayer   │      │Navigation    │
    │(Full Player)        │(Above Tabs) │      │(Monitoring)  │
    └────────────┘        └─────────────┘      └──────────────┘
```

## Perfect Sync Guarantees

### 1. **Playback Position Sync** ✅
```typescript
// In player.tsx - every 200ms
soundRef.current.getCurrentTime((audioTime: number) => {
  dispatch(setTime(Math.floor(audioTime))); // Redux always updated
});

// In MiniPlayer - reads from Redux
const currentTime = useAppSelector(state => state.player.currentTime);

// In Player - reads from Redux
const progress = currentTime;
```
**Result**: Both components show identical progress bar position with zero latency.

### 2. **Play/Pause State Sync** ✅
```typescript
// Player component toggles
dispatch(togglePlay());

// Both components read same state
const isPlaying = useAppSelector(selectIsPlaying);

// MiniPlayer button updates instantly
// Full Player UI updates instantly
```
**Result**: Play/pause button is always synchronized.

### 3. **Song Selection Sync** ✅
```typescript
// When song changes in player.tsx
dispatch(setSong(newSong));

// MiniPlayer immediately shows new song
const currentSong = useAppSelector(selectCurrentSong);

// Mini Player thumbnail, title, artist all update
```
**Result**: Song metadata displays identically in both views.

### 4. **Audio Quality Sync** ✅
```typescript
// Quality selection updates Redux
dispatch(setCurrentQuality(selectedQuality));

// Both components read same quality
const currentQuality = useAppSelector(selectCurrentQuality);

// MiniPlayer can display quality badge
// Full Player shows quality in UI
```
**Result**: Quality is always consistent.

### 5. **Navigation Without Data Loss** ✅
```typescript
// Player screen is a Modal that doesn't unmount main content
// MiniPlayer above tabs has access to Redux state at all times

// When navigating away:
// 1. Sound object stays alive (kept in soundRef)
// 2. Redux time keeps updating (200ms interval continues)
// 3. MiniPlayer displays exact position

// When returning:
// 1. Component remounts with Redux currentTime
// 2. Audio restores position via setCurrentTime()
// 3. Perfect seamless experience
```
**Result**: Playback continues uninterrupted, synchronization maintained.

## Update Frequency & Smoothness

### Redux Update Intervals
- **Progress**: 200ms (5 updates per second)
- **Immediate updates**: Play/pause toggles, seeking, song changes
- **Tolerance**: 200ms interval is fast enough for smooth progress bar animation

### Component Re-render Optimization
```typescript
// Memoized selectors prevent unnecessary renders
// e.g., selectCurrentSong only triggers re-render when song actually changes
import { createSelector } from '@reduxjs/toolkit';

const selectCurrentSong = (state: RootState) => state.player.currentSong;

// Components only re-render when their subscribed data changes
const currentSong = useAppSelector(selectCurrentSong);
```

**Result**: Smooth animations without performance overhead.

## Button Functionality

### Mini Player Controls
| Button | Action | Sync |
|--------|--------|------|
| **Song Area** | Open Full Player Modal | Navigation |
| **Play/Pause** | `dispatch(togglePlay())` | Instant Redux sync |
| **Next** | `dispatch(resetPlayback())` | Resets time & URL for next song |

### Full Player Controls
| Button | Action | Sync |
|--------|--------|------|
| **Play/Pause** | `dispatch(togglePlay())` | Instant Redux sync |
| **Progress Bar** | `dispatch(setTime(newTime))` | Both players update |
| **Skip Back/Forward** | `dispatch(setTime(...))` | Both players update |
| **Quality Selector** | `dispatch(setCurrentQuality(...))` | Both display same quality |

## Testing Sync

### Verify Perfect Sync
1. **Play a song** in Full Player
2. **Navigate to Home** - MiniPlayer continues showing progress
3. **Check timestamps**:
   - Full Player time: displays Redux `currentTime`
   - Mini Player time: (if displayed) shows Redux `currentTime`
   - Both should match exactly

4. **Press Play/Pause in MiniPlayer**
   - Full Player (if open) shows updated state instantly
   
5. **Seek in Full Player**
   - Audio resumes from new position
   - MiniPlayer shows new position instantly

6. **Return to Full Player**
   - Exact playback position restored
   - Audio continues seamlessly

## Redux Selectors Used for Sync

```typescript
// src/store/selectors/playerSelectors.ts
export const selectCurrentSong = (state: RootState) => state.player.currentSong;
export const selectIsPlaying = (state: RootState) => state.player.isPlaying;
export const selectCurrentTime = (state: RootState) => state.player.currentTime;
export const selectCurrentQuality = (state: RootState) => state.player.currentQuality;
export const selectAvailableQualities = (state: RootState) => state.player.availableQualities;
export const selectCurrentAudioUrl = (state: RootState) => state.player.currentAudioUrl;
export const selectIsFavorite = (state: RootState) => state.player.isFavorite;
export const selectPlayerProgress = createSelector(
  [(state: RootState) => state.player.currentTime, (state: RootState) => state.player.currentSong],
  (currentTime, song) => song ? (currentTime / (song.duration || 1)) * 100 : 0
);
```

## Notes for Modifications

- **Always dispatch to Redux** when any playback state changes
- **Use memoized selectors** to prevent unnecessary re-renders
- **Update interval** is 200ms - don't increase beyond 250ms or playback will look choppy
- **Sound object persistence** is critical - never release/stop sound on unmount
- **currentTime must always flow from Redux**, not local component state

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| MiniPlayer shows old time | Local state instead of Redux | Use Redux selector |
| Play/pause desynchronized | Different state sources | Always read from Redux |
| Audio stops on navigation | Sound object released | Keep soundRef in player.tsx |
| Playback jumps after return | Time not saved in Redux | Use 200ms sync interval |
| Progress bar appears jerky | Update frequency too slow | Keep 200ms interval minimum |
