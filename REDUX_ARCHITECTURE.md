# Redux State Management - Separation of Concerns Guide

## Overview

This document outlines the improved Redux architecture for the Musio app with proper separation of concerns.

## Architecture Structure

```
src/
├── store/
│   ├── index.ts                 # Store configuration
│   ├── hooks.ts                 # ✅ Backward compatibility re-export
│   ├── playerSlice.ts           # ✅ Player state & reducers with thunk handlers
│   ├── searchSlice.ts           # Search state & reducers
│   ├── favoritesSlice.ts        # Favorites state & reducers
│   ├── themeSlice.ts            # Theme state & reducers
│   ├── selectors/               # ✅ NEW: Memoized selectors
│   │   ├── index.ts
│   │   ├── playerSelectors.ts
│   │   ├── searchSelectors.ts
│   │   ├── favoritesSelectors.ts
│   │   └── themeSelectors.ts
│   ├── thunks/                  # ✅ NEW: Async thunks for complex logic
│   │   └── playerThunks.ts
│   └── hooks/                   # ✅ NEW: Custom hooks for separation
│       ├── index.ts
│       ├── usePlayerControl.ts
│       ├── usePlayerAudio.ts
│       └── usePlayerFavorites.ts
│
├── components/
│   ├── player/                  # ✅ NEW: Separated player components
│   │   ├── ProgressBar.tsx      # Presentational component
│   │   ├── PlaybackControls.tsx
│   │   └── QualitySelector.tsx
│   └── player.tsx               # Main player container component
```

## Key Improvements

### 1. **Selectors (Separation of Data Access)**

**Before:** Components directly accessed state with `state.player.isPlaying`
**After:** Use memoized selectors for better performance and maintainability

```typescript
// Use in components
import { selectIsPlaying, selectCurrentSong } from '../store/selectors';

const isPlaying = useAppSelector(selectIsPlaying);
const currentSong = useAppSelector(selectCurrentSong);
```

**Benefits:**
- ✅ Memoization prevents unnecessary re-renders
- ✅ Decouples components from state structure
- ✅ Reusable across components
- ✅ Easier refactoring if state structure changes

### 2. **Async Thunks (Separation of Business Logic)**

**Before:** Business logic (quality selection, audio loading) scattered in components
**After:** Centralized in thunks

```typescript
// File: src/store/thunks/playerThunks.ts
export const loadAudioByNetwork = createAsyncThunk(
  'player/loadAudioByNetwork',
  async (song: Song) => {
    const result = await selectAudioUrlByNetwork(song);
    return { url: result.url, quality: result.quality };
  }
);
```

**Benefits:**
- ✅ Business logic centralized and testable
- ✅ Automatic loading states (pending, fulfilled, rejected)
- ✅ Consistent error handling
- ✅ Reusable across components

### 3. **Custom Hooks (Separation of Concerns)**

**Before:** Components mixed UI logic, state management, and business logic
**After:** Dedicated custom hooks for each concern

#### `usePlayerControl()`
Manages playback control (play/pause, seek, time)
```typescript
const { isPlaying, currentTime, togglePlay, seek } = usePlayerControl();
```

#### `usePlayerAudio()`
Manages audio loading and quality selection
```typescript
const { 
  currentAudioUrl, 
  currentQuality,
  availableQualities,
  loadAudioByNetworkSpeed,
  loadAudioBySpecificQuality 
} = usePlayerAudio();
```

#### `usePlayerFavorites()`
Manages favorite songs
```typescript
const { 
  isFavorite, 
  toggleFavorite,
  addFavorite,
  removeFavorite
} = usePlayerFavorites();
```

**Benefits:**
- ✅ Clear separation of concerns
- ✅ Easy to test and reuse
- ✅ Components focus on rendering only
- ✅ Hooks focus on specific domains

### 4. **Presentational Components (Pure UI)**

**Before:** Large monolithic player component (~569 lines)
**After:** Split into focused presentational components

```typescript
// ProgressBar.tsx - Pure UI component
interface ProgressBarProps {
  progress: number;
  duration: number;
  onSeek: (percentage: number) => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  duration, 
  onSeek 
}) => {
  // Just render, no logic
};
```

**Benefits:**
- ✅ Easier to test (no Redux dependencies)
- ✅ More reusable
- ✅ Better performance
- ✅ Cleaner component code

## Usage Examples

### In Components

```typescript
import React from 'react';
import { usePlayerControl } from '../store/hooks';
import { usePlayerAudio } from '../store/hooks';
import { usePlayerFavorites } from '../store/hooks';

export const PlayerComponent: React.FC = () => {
  // Use dedicated hooks
  const { isPlaying, togglePlay } = usePlayerControl();
  const { currentAudioUrl, loadAudioByNetworkSpeed } = usePlayerAudio();
  const { isFavorite, toggleFavorite } = usePlayerFavorites();

  // Component only handles UI logic
  return (
    <Player
      isPlaying={isPlaying}
      onTogglePlay={togglePlay}
      currentAudioUrl={currentAudioUrl}
      isFavorite={isFavorite}
      onToggleFavorite={toggleFavorite}
    />
  );
};
```

### Selecting State

```typescript
import { selectCurrentSong, selectIsPlaying } from '../store/selectors';

const currentSong = useAppSelector(selectCurrentSong);
const isPlaying = useAppSelector(selectIsPlaying);
```

### Dispatching Thunks

```typescript
import { useAppDispatch } from '../store/hooks';
import { loadAudioByNetwork } from '../store/thunks/playerThunks';

const dispatch = useAppDispatch();

// Automatic loading state management
dispatch(loadAudioByNetwork(song)).unwrap().then(() => {
  // Audio loaded successfully
}).catch(error => {
  // Handle error
});
```

## Separation of Concerns

### 1. **UI Layer** (Components)
- Renders based on props
- Delegates actions to event handlers
- No Redux logic

### 2. **Logic Layer** (Custom Hooks)
- Manages component state and side effects
- Orchestrates Redux actions
- Handles business logic coordination

### 3. **State Layer** (Redux)
- Manages application state
- Reducers handle state updates
- Selectors provide optimized data access

### 4. **Business Logic Layer** (Thunks)
- Handles complex async operations
- Transforms data
- Coordinates with external services

### 5. **Utilities** (Helpers)
- Pure functions
- No side effects
- Reusable logic

## Data Flow

```
Component
  ↓
Custom Hook (usePlayerAudio)
  ↓
Thunk (loadAudioByNetwork)
  ↓
Utility (selectAudioUrlByNetwork)
  ↓
API/Network
  ↓
Reducer (handles async states)
  ↓
Redux Store
  ↓
Selectors (selectCurrentAudioUrl)
  ↓
Component (re-renders with new data)
```

## Testing Strategy

### 1. **Test Selectors** (Pure functions)
```typescript
describe('playerSelectors', () => {
  it('selectIsPlaying returns playing state', () => {
    const mockState: RootState = {
      player: { isPlaying: true, /* ... */ }
    };
    expect(selectIsPlaying(mockState)).toBe(true);
  });
});
```

### 2. **Test Thunks** (Async logic)
```typescript
it('loadAudioByNetwork loads audio and quality', async () => {
  const song: Song = { /* ... */ };
  const result = await dispatch(loadAudioByNetwork(song)).unwrap();
  expect(result.url).toBeDefined();
  expect(result.quality).toBeDefined();
});
```

### 3. **Test Custom Hooks** (Behavior)
```typescript
const { result } = renderHook(() => usePlayerControl());
act(() => {
  result.current.togglePlay();
});
expect(result.current.isPlaying).toBe(true);
```

### 4. **Test Components** (UI rendering)
```typescript
render(<ProgressBar progress={50} duration={100} onSeek={jest.fn()} />);
expect(screen.getByText('00:50')).toBeInTheDocument();
```

## Migration Checklist

- [ ] ✅ Selectors created for all slices
- [ ] ✅ Thunks created for async operations
- [ ] ✅ Custom hooks created for player logic
- [ ] [ ] Refactor player.tsx to use custom hooks
- [ ] [ ] Create presentational components
- [ ] [ ] Update all components to use selectors
- [ ] [ ] Add error handling in components
- [ ] [ ] Write tests for selectors, thunks, hooks
- [ ] [ ] Update documentation

## Best Practices

1. **Always use selectors** instead of direct state access
2. **Leverage custom hooks** to encapsulate related logic
3. **Keep components presentational** - they should only render UI
4. **Use thunks** for any async operations
5. **Memoize selectors** to prevent unnecessary recalculations
6. **Type everything** for better DX and fewer bugs
7. **Keep slices focused** - separate concerns by domain
8. **Test in isolation** - test selectors, thunks, hooks separately

## Files Modified/Created

### Created
- ✅ `src/store/selectors/` - Selector files
- ✅ `src/store/thunks/playerThunks.ts` - Async thunks
- ✅ `src/store/hooks/` - Custom hooks
- ✅ `src/components/player/ProgressBar.tsx` - Presentational components

### Modified
- ✅ `src/store/playerSlice.ts` - Added thunk handlers
- ✅ `src/store/hooks.ts` - Re-export forwarding

## Next Steps

1. Refactor `player.tsx` to use the new hooks
2. Create additional presentational components
3. Add error boundaries for better error handling
4. Implement caching for thunk results
5. Add optimistic updates for favorites
6. Create integration tests for the Redux flow
