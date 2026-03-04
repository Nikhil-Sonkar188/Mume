# Quick Implementation Guide

## How to Use the New Redux Structure

### 1. In Your Components - Use Custom Hooks

Instead of directly accessing Redux store, use the dedicated custom hooks:

#### For Player Playback Control
```typescript
import { usePlayerControl } from '../store/hooks';

export const PlayerComponent = () => {
  const { isPlaying, currentTime, togglePlay, seek, setTime } = usePlayerControl();

  return (
    <>
      <Button onPress={togglePlay}>
        {isPlaying ? 'Pause' : 'Play'}
      </Button>
      <Text>{currentTime}s</Text>
    </>
  );
};
```

#### For Audio Loading & Quality
```typescript
import { usePlayerAudio } from '../store/hooks';

export const QualitySelectorComponent = () => {
  const {
    currentAudioUrl,
    currentQuality,
    availableQualities,
    isLoadingAudio,
    audioError,
    loadAudioByNetworkSpeed,
    loadAudioBySpecificQuality,
  } = usePlayerAudio();

  const handleLoadAudio = async (song) => {
    const success = await loadAudioByNetworkSpeed(song);
    if (success) {
      console.log('Audio loaded:', currentQuality);
    }
  };

  return (
    <>
      {isLoadingAudio && <ActivityIndicator />}
      {audioError && <Text style={{color: 'red'}}>{audioError}</Text>}
      <Text>Current Quality: {currentQuality}</Text>
    </>
  );
};
```

#### For Managing Favorites
```typescript
import { usePlayerFavorites } from '../store/hooks';

export const FavoriteButtonComponent = ({ song }) => {
  const { isFavorite, toggleFavorite, addFavorite, removeFavorite } = usePlayerFavorites();

  return (
    <TouchableOpacity onPress={() => toggleFavorite(song)}>
      <Icon name={isFavorite(song.id) ? 'heart-fill' : 'heart'} />
    </TouchableOpacity>
  );
};
```

### 2. Using Selectors for State

For more direct access to specific state pieces, use selectors:

```typescript
import { 
  selectCurrentSong, 
  selectIsPlaying,
  selectPlayerProgress,
  selectIsFavorite 
} from '../store/selectors';
import { useAppSelector } from '../store/hooks';

export const SongInfoComponent = () => {
  const currentSong = useAppSelector(selectCurrentSong);
  const isPlaying = useAppSelector(selectIsPlaying);
  const progress = useAppSelector(selectPlayerProgress);

  return (
    <>
      <Text>{currentSong?.title}</Text>
      <Text>{progress}%</Text>
    </>
  );
};
```

### 3. Dispatching Thunks Directly (Advanced)

If you need more control, you can dispatch thunks directly:

```typescript
import { useAppDispatch } from '../store/hooks';
import { loadAudioByNetwork, loadAudioByQuality } from '../store/thunks/playerThunks';

export const AdvancedPlayerComponent = ({ song }) => {
  const dispatch = useAppDispatch();

  const handleLoadAudio = async () => {
    try {
      const result = await dispatch(loadAudioByNetwork(song)).unwrap();
      console.log('Audio loaded:', result.quality);
    } catch (error) {
      console.error('Failed to load:', error);
    }
  };

  return <Button onPress={handleLoadAudio}>Load Audio</Button>;
};
```

### 4. Creating Presentational Components

Create "pure" components that only render based on props:

```typescript
// PlaybackButton.tsx - Pure presentational component
interface PlaybackButtonProps {
  isPlaying: boolean;
  isLoading: boolean;
  onPress: () => void;
  theme: ThemeColors;
}

export const PlaybackButton: React.FC<PlaybackButtonProps> = ({
  isPlaying,
  isLoading,
  onPress,
  theme,
}) => {
  if (isLoading) return <ActivityIndicator size="large" color={theme.primary} />;

  return (
    <TouchableOpacity onPress={onPress}>
      <MaterialIcons
        name={isPlaying ? 'pause' : 'play-arrow'}
        size={40}
        color={theme.primary}
      />
    </TouchableOpacity>
  );
};

// PlayerContainer.tsx - Smart component that connects to Redux
import { usePlayerControl } from '../store/hooks';

export const PlayerContainer: React.FC = () => {
  const { isPlaying, togglePlay } = usePlayerControl();
  const { theme } = useTheme();
  // Could also be isLoadingAudio from usePlayerAudio

  return (
    <PlaybackButton
      isPlaying={isPlaying}
      isLoading={false}
      onPress={togglePlay}
      theme={theme}
    />
  );
};
```

### 5. All Available Selectors

#### Player Selectors
```typescript
import {
  selectCurrentSong,
  selectIsPlaying,
  selectCurrentTime,
  selectIsFavorite,
  selectCurrentAudioUrl,
  selectCurrentQuality,
  selectAvailableQualities,
  selectAllPlayerData,        // All player data in one selector
  selectIsAudioLoaded,        // Derived selector
  selectPlayerProgress,       // Derived selector
} from '../store/selectors';
```

#### Search Selectors
```typescript
import {
  selectRecentSearches,
  selectSearchResults,
  selectHasRecentSearches,    // Derived
  selectRecentSearchesCount,  // Derived
  selectHasSearchResults,     // Derived
  selectSearchResultsCount,   // Derived
} from '../store/selectors';
```

#### Favorites Selectors
```typescript
import {
  selectFavoriteSongs,
  selectFavoritesCount,       // Derived
  selectIsSongFavorite,       // Takes songId parameter
  selectFavoriteSongById,     // Takes songId parameter
  selectHasFavorites,         // Derived
} from '../store/selectors';
```

#### Theme Selectors
```typescript
import {
  selectIsDarkTheme,
  selectIsLightTheme,
} from '../store/selectors';
```

### 6. Error Handling Pattern

```typescript
export const SafePlayerComponent = ({ song }) => {
  const { 
    currentAudioUrl, 
    isLoadingAudio, 
    audioError,
    loadAudioByNetworkSpeed 
  } = usePlayerAudio();

  useEffect(() => {
    if (!currentAudioUrl && song) {
      loadAudioByNetworkSpeed(song);
    }
  }, [song, currentAudioUrl, loadAudioByNetworkSpeed]);

  if (isLoadingAudio) {
    return <ActivityIndicator />;
  }

  if (audioError) {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ color: 'red', marginBottom: 8 }}>
          Error: {audioError}
        </Text>
        <TouchableOpacity 
          onPress={() => loadAudioByNetworkSpeed(song)}
          style={{ backgroundColor: '#FF7A00', padding: 8 }}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentAudioUrl) {
    return <Text>No audio available</Text>;
  }

  return <AudioPlayer url={currentAudioUrl} />;
};
```

## Benefits Summary

✅ **Testable** - Each piece can be tested in isolation
✅ **Reusable** - Hooks and selectors can be used anywhere
✅ **Maintainable** - Clear separation of concerns
✅ **Scalable** - Easy to add new features
✅ **Performance** - Memoized selectors prevent unnecessary re-renders
✅ **Type-Safe** - Full TypeScript support
✅ **Developer Experience** - Clear, intuitive APIs

## Common Patterns

### Pattern 1: Load Data on Component Mount
```typescript
useEffect(() => {
  const loadData = async () => {
    if (song && !currentAudioUrl) {
      await loadAudioByNetworkSpeed(song);
    }
  };
  loadData();
}, [song, currentAudioUrl, loadAudioByNetworkSpeed]);
```

### Pattern 2: Conditional Rendering Based on State
```typescript
const { isLoadingAudio, audioError } = usePlayerAudio();

return (
  <>
    {isLoadingAudio && <Spinner />}
    {audioError && <ErrorBanner message={audioError} />}
    {!isLoadingAudio && !audioError && <Player />}
  </>
);
```

### Pattern 3: Quality Selection Flow
```typescript
const { 
  currentQuality,
  availableQualities, 
  loadAudioBySpecificQuality 
} = usePlayerAudio();

const handleQualityChange = async (newQuality: string) => {
  await loadAudioBySpecificQuality(song, newQuality);
};
```

### Pattern 4: Optimistic Updates
```typescript
const { toggleFavorite } = usePlayerFavorites();

const handleFavoriteClick = () => {
  // Update UI immediately (optimistic)
  toggleFavorite(song);
  // Redux thunk will handle validation
};
```
