# Audio Quality Selection Feature

## Overview
This app now supports automatic audio quality selection based on your internet connection speed, with the ability to manually select preferred audio quality (12kbps, 48kbps, 96kbps, 160kbps, 320kbps).

## How It Works

### Automatic Quality Selection
When you press the play button, the app:
1. **Measures Network Speed**: Downloads a small probe (100KB) to calculate your actual download speed
2. **Selects Appropriate Quality**:
   - **< 20 kbps**: 12kbps (minimal data usage)
   - **20-60 kbps**: 48kbps (very low data)
   - **60-120 kbps**: 96kbps (low data)
   - **120-200 kbps**: 160kbps (standard quality)
   - **> 200 kbps**: 320kbps (highest quality)
3. **Loads Audio**: Uses the selected quality's audio URL from the API

### Manual Quality Selection
1. Look at the secondary controls section (bottom controls)
2. Tap the **Quality** button (high-quality icon) on the left
3. A menu appears showing all available qualities for the song
4. Select your preferred quality
5. The audio URL will be updated and playback will switch to the new quality

## Implementation Details

### Core Files Modified

#### `src/utils/audioHelper.ts`
- **`measureDownloadKbps()`**: Measures network speed with timeout handling
- **`pickQualityBySpeed()`**: Maps speed to quality level
- **`selectAudioUrlByNetwork()`**: Returns `{ url, quality, speed }` object with detailed info
- **`selectAudioUrlByQuality()`**: Selects audio by specific quality level
- **`getAvailableQualities()`**: Returns sorted list of available qualities

#### `src/store/playerSlice.ts`
- **`currentQuality`**: Tracks current quality in Redux state
- **`availableQualities`**: Lists all available qualities for the song
- **`setCurrentQuality()`**: Action to update current quality
- **`setAvailableQualities()`**: Action to set available qualities

#### `src/components/player.tsx`
- Added quality selector button with visual indicator
- Added quality selection modal menu
- Updated `handlePlayPress()` to use new quality selection
- Added `handleQualitySelect()` for manual quality changes
- Displays current quality in the secondary controls

### Song Object Requirements
Songs must include the `downloadUrl` property:
```typescript
{
  id: string;
  title: string;
  artist: string;
  image: string;
  duration: number;
  downloadUrl: Array<{
    quality: string;  // "12kbps", "48kbps", "96kbps", "160kbps", "320kbps"
    link: string;     // URL to audio file
  }>;
}
```

## Debugging

### Check Console Logs
Look for messages like:
```
[Audio] Available qualities: 12kbps, 48kbps, 96kbps, 160kbps, 320kbps
[Network] Measured speed: 250.45 kbps from 100000 bytes in 3.20s
[Audio] Detected speed: 250.45 kbps, selecting: 320kbps
[Player] Audio selection result: { url: "...", quality: "320kbps", speed: 250.45 }
```

### Common Issues

1. **No Available Qualities**
   - Ensure the API response includes `downloadUrl` array
   - Check that song object has all required fields

2. **Slow Quality Detection**
   - First probe can be slow (up to 10 seconds timeout)
   - Subsequent switches use cached URL immediately

3. **Quality Not Changing**
   - Verify the quality exists in `availableQualities`
   - Check that the returned `url` is not null

## API Response Format
The API should return songs with this structure:
```json
{
  "data": [
    {
      "id": "song123",
      "name": "Song Title",
      "duration": "300",
      "downloadUrl": [
        {
          "quality": "12kbps",
          "link": "https://..."
        },
        {
          "quality": "320kbps",
          "link": "https://..."
        }
      ]
    }
  ]
}
```

## Performance Notes
- Network measurement happens only during play button press
- Quality change is instant (no re-measurement needed)
- Available qualities are cached in Redux state
- Modal overlay provides smooth quality selection experience

## Future Improvements
- [ ] Remember user's last selected quality
- [ ] Show network speed indicator with speed threshold warnings
- [ ] Add data usage estimates for each quality
- [ ] Cache downloaded quality preference in localStorage
- [ ] Add quality preset recommendations based on device type
