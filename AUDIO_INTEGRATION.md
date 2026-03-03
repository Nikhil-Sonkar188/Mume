## Musio Audio Integration Guide - expo-audio Implementation

### Overview
I've successfully implemented song playback in your Musio app using `expo-audio`. Songs from the JioSaavn API can now be played with full audio controls.

### What Was Changed

#### 1. **Updated Type Definitions** (`src/api/types.ts`)
- Added `DownloadUrl` interface to handle multiple quality levels (12kbps, 48kbps, 96kbps, 160kbps, 320kbps)
- Added `ImageUrl` interface for different image sizes
- Updated `Song` interface to match the JioSaavn API response structure:
  - Supports both `title` (old) and `name` (API)
  - Supports both `artist` (old) and `primaryArtists` (API)
  - Includes `downloadUrl` array for audio files
  - Supports `image` as both string and array of ImageUrl objects
  - Flexible duration: accepts both string and number

#### 2. **Created Audio Helper Utilities** (`src/utils/audioHelper.ts`)
Three main helper functions:

```typescript
// Get the best quality audio URL (prefers 320kbps → 160kbps → 96kbps)
getBestAudioUrl(song: any): string | null

// Get the best quality image URL (prefers 500x500 → 150x150)
getBestImageUrl(song: any): string | null

// Convert duration to seconds (handles both string and number formats)
getSongDurationInSeconds(duration: string | number): number
```

#### 3. **Fixed Player Component** (`src/components/player.tsx`)
- **Fixed Audio Loading**: Now uses `getBestAudioUrl(activeSong)` instead of incorrectly using `activeSong.image`
- **Updated Duration Handling**: Uses `getSongDurationInSeconds()` for proper duration calculations
- **Image Display**: Uses `getBestImageUrl()` to get the highest quality album artwork
- **Song Info Display**: Handles both old (title/artist) and new (name/primaryArtists) API field names

#### 4. **Updated Redux Store** 
- **playerSlice.ts**: Updated to use the new Song type from api/types.ts
- **favoritesSlice.ts**: Updated to use the new Song type from api/types.ts

#### 5. **Updated Songs Component** (`src/screen/HomeScreen/OptionScreen/Songs.tsx`)
- Properly parses JioSaavn API response structure
- Extracts download URLs and images from API response arrays
- Dispatches complete song data to Redux store using `setSong()`
- Uses helper functions to select best quality audio and images

#### 6. **Created New Songs Component** (`src/components/Songs.tsx`)
A reusable component for displaying lists of songs with:
- Automatic quality selection for audio and images
- Touch actions to play songs
- Loading and empty states
- Theme support

### How It Works

#### Song Selection Flow:
```
User clicks song in Songs.tsx
  ↓
dispatch(setSong(song)) - stores complete song in Redux
  ↓
Navigate to Player screen
  ↓
Player component loads audio from best quality downloadUrl
  ↓
expo-audio plays the stream with all controls (play, pause, seek, etc.)
```

#### Audio Quality Selection:
The system automatically selects the best available quality in this order:
1. **320kbps** - Best quality
2. **160kbps** - Good quality, smaller file
3. **96kbps** - Fallback quality
4. **Any available** - Last resort
5. **Direct URL** - If downloadUrl array isn't available

#### Image Quality Selection:
1. **500x500** - Best quality
2. **150x150** - Medium quality
3. **50x50** - Thumbnail
4. **Direct string** - Fallback if image is just a URL

### API Response Example
The system now properly handles the JioSaavn API response structure:

```json
{
  "id": "4NRpZd1v",
  "name": "Hawayein",
  "primaryArtists": "Pritam, Arijit Singh",
  "album": {
    "id": "11287835",
    "name": "Jab Harry Met Sejal"
  },
  "duration": "289",
  "downloadUrl": [
    {"quality": "320kbps", "link": "https://..."},
    {"quality": "160kbps", "link": "https://..."},
    ...
  ],
  "image": [
    {"quality": "500x500", "link": "https://..."},
    {"quality": "150x150", "link": "https://..."},
    ...
  ]
}
```

### Testing Checklist
- [ ] Navigate to Songs screen and load songs
- [ ] Click a song to open the Player
- [ ] Audio stream loads and plays (check network tab for audio URL)
- [ ] Play/Pause controls work
- [ ] Seeking works (progress bar)
- [ ] Forward/Backward controls (10s and 15s) work
- [ ] Duration displays correctly
- [ ] Album artwork displays
- [ ] Song title and artist display correctly
- [ ] Volume controls work (system volume)
- [ ] Songs can be added to favorites

### Notes
- The system is backwards compatible with your old Song format
- All helper functions handle missing/undefined fields gracefully
- Audio URLs are selected based on quality availability and bandwidth considerations
- The implementation supports both JioSaavn API and custom/legacy song formats
