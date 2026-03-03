import { Song, DownloadUrl } from '../api/types';

/**
 * Get the best quality audio URL from a song's downloadUrl array
 * Prefers 320kbps, then 160kbps, then any available URL
 */
export const getBestAudioUrl = (song: any): string | null => {
  // Handle both old format (song.url) and new format (song.downloadUrl)
  if (!song) return null;

  // If downloadUrl array exists, find the best quality
  if (song.downloadUrl && Array.isArray(song.downloadUrl)) {
    const downloadUrls = song.downloadUrl as DownloadUrl[];
    
    // Prefer 320kbps first
    const best320 = downloadUrls.find(d => d.quality === '320kbps');
    if (best320?.link) return best320.link;
    
    // Fall back to 160kbps
    const best160 = downloadUrls.find(d => d.quality === '160kbps');
    if (best160?.link) return best160.link;
    
    // Fall back to 96kbps
    const best96 = downloadUrls.find(d => d.quality === '96kbps');
    if (best96?.link) return best96.link;
    
    // Fall back to any available URL
    const firstAvailable = downloadUrls.find(d => d.link);
    if (firstAvailable?.link) return firstAvailable.link;
  }
  
  // Fall back to direct url property if available
  if (song.url && typeof song.url === 'string') {
    return song.url;
  }
  
  return null;
};

/**
 * Get the best quality image URL from a song's image array
 * Prefers 500x500, then 150x150, then any available URL
 */
export const getBestImageUrl = (song: any): string | null => {
  if (!song) return null;

  // If image array exists, find the best quality
  if (song.image && Array.isArray(song.image)) {
    const images: any[] = song.image;
    
    // Prefer 500x500
    const best500 = images.find(img => img.quality === '500x500');
    if (best500?.link) return best500.link;
    
    // Fall back to 150x150
    const best150 = images.find(img => img.quality === '150x150');
    if (best150?.link) return best150.link;
    
    // Fall back to any available URL
    const firstAvailable = images.find(img => img.link);
    if (firstAvailable?.link) return firstAvailable.link;
  }
  
  // Fall back to direct image property (string) if available
  if (typeof song.image === 'string') {
    return song.image;
  }
  
  return null;
};

/**
 * Get song duration in seconds
 * Handles both string and number formats
 */
export const getSongDurationInSeconds = (duration: string | number | undefined): number => {
  if (!duration) return 0;
  
  if (typeof duration === 'number') return duration;
  
  if (typeof duration === 'string') {
    const parsed = parseInt(duration, 10);
    if (!isNaN(parsed)) return parsed;
  }
  
  return 0;
};
