import { Song, DownloadUrl } from '../api/types';

/**
 * Get the best quality audio URL from a song's downloadUrl array
 * Prefers 320kbps, then 160kbps, then any available URL
 */
export const getBestAudioUrl = (song: any): string | null => {
  // Handle both old format (song.url) and new format (song.downloadUrl)
  if (!song) {
    console.log('[getBestAudioUrl] Song is null');
    return null;
  }

  console.log('[getBestAudioUrl] Song:', song.id, song.title);
  console.log('[getBestAudioUrl] Has downloadUrl?', !!song.downloadUrl, 'Is array?', Array.isArray(song.downloadUrl));
  
  // If downloadUrl array exists, find the best quality
  if (song.downloadUrl && Array.isArray(song.downloadUrl)) {
    const downloadUrls = song.downloadUrl as DownloadUrl[];
    console.log('[getBestAudioUrl] Available qualities:', downloadUrls.map(d => d.quality).join(', '));
    
    // Prefer 320kbps first
    const best320 = downloadUrls.find(d => d.quality === '320kbps');
    if (best320?.url) {
      console.log('[getBestAudioUrl] Found 320kbps');
      return best320.url;
    }
    
    // Fall back to 160kbps
    const best160 = downloadUrls.find(d => d.quality === '160kbps');
    if (best160?.url) {
      console.log('[getBestAudioUrl] Found 160kbps');
      return best160.url;
    }
    
    // Fall back to 96kbps
    const best96 = downloadUrls.find(d => d.quality === '96kbps');
    if (best96?.url) {
      console.log('[getBestAudioUrl] Found 96kbps');
      return best96.url;
    }
    
    // Fall back to any available URL
    const firstAvailable = downloadUrls.find(d => d.url);
    if (firstAvailable?.url) {
      console.log('[getBestAudioUrl] Found first available:', firstAvailable.quality);
      return firstAvailable.url;
    }
  }
  
  // Fall back to direct url property if available
  if (song.url && typeof song.url === 'string') {
    return song.url;
  }
  
  return null;
};

/**
 * Measure approximate download speed (kbps) by requesting a small range from a URL.
 * Returns kilobits per second or null on failure.
 * Uses timeout to ensure measurement completes quickly.
 * @param probeUrl URL to probe
 * @param probeBytes Bytes to download for measurement (default: 50KB for speed)
 */
export const measureDownloadKbps = async (probeUrl: string, probeBytes = 50000): Promise<number | null> => {
  try {
    // Create abort controller with 5 second timeout for fast response
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const start = Date.now();
    const res = await fetch(probeUrl, { 
      headers: { Range: `bytes=0-${probeBytes - 1}` },
      signal: controller.signal 
    });
    
    clearTimeout(timeoutId);
    
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const durationSec = (Date.now() - start) / 1000;
    if (durationSec <= 0) return null;
    const bytes = buffer.byteLength;
    const kilobits = (bytes * 8) / 1000;
    const speed = kilobits / durationSec; // kbps
    console.log(`[Network] Measured speed: ${speed.toFixed(2)} kbps from ${probeBytes} bytes in ${durationSec.toFixed(2)}s`);
    return speed;
  } catch (e) {
    console.warn('[Network] Speed measurement failed:', e);
    return null;
  }
};

/**
 * Pick quality based on measured speed (kbps)
 * Thresholds: <20 -> 12kbps, <60 -> 48kbps, <120 -> 96kbps, <200 -> 160kbps, >=200 -> 320kbps
 */
export const pickQualityBySpeed = (kbps: number): string => {
  if (kbps < 20) return '12kbps';
  if (kbps < 60) return '48kbps';
  if (kbps < 120) return '96kbps';
  if (kbps < 200) return '160kbps';
  return '320kbps';
};

/**
 * Choose an audio link from `song.downloadUrl` based on measured network speed.
 * If measurement fails, falls back to `getBestAudioUrl`.
 * Thresholds (kbps): <20 -> 12kbps, <60 -> 48kbps, <120 -> 96kbps, <200 -> 160kbps, >=200 -> 320kbps
 * @returns Object with chosen URL, quality used, and measured speed
 */
export const selectAudioUrlByNetwork = async (song: any): Promise<{ url: string | null; quality: string; speed: number | null }> => {
  if (!song) return { url: null, quality: 'unknown', speed: null };
  
  const downloadUrls = Array.isArray(song.downloadUrl) ? song.downloadUrl.slice() : [];
  console.log(`[Audio] Available qualities:`, downloadUrls.map((d: DownloadUrl) => d.quality).join(', '));
  
  if (downloadUrls.length === 0) {
    const fallbackUrl = getBestAudioUrl(song);
    return { url: fallbackUrl, quality: 'fallback', speed: null };
  }

  // Prefer probing a high-quality URL if available
  const probeCandidates = ['320kbps', '160kbps', '96kbps', '48kbps', '12kbps'];
  let probeUrl: string | null = null;
  for (const q of probeCandidates) {
    const item = downloadUrls.find((d: any) => d.quality === q && d.url);
    if (item) { probeUrl = item.url; break; }
  }
  // fallback to first available
  if (!probeUrl) probeUrl = downloadUrls.find((d: any) => d.url)?.url || null;

  if (!probeUrl) {
    const fallbackUrl = getBestAudioUrl(song);
    return { url: fallbackUrl, quality: 'fallback (no url)', speed: null };
  }

  const speedKbps = await measureDownloadKbps(probeUrl);

  if (speedKbps == null) {
    const fallbackUrl = getBestAudioUrl(song);
    console.warn('[Audio] Speed measurement failed, using best quality fallback');
    return { url: fallbackUrl, quality: 'fallback (no speed)', speed: null };
  }

  // Pick quality based on measured speed
  const desired = pickQualityBySpeed(speedKbps);
  console.log(`[Audio] Detected speed: ${speedKbps.toFixed(2)} kbps, selecting: ${desired}`);
  
  const chosen = downloadUrls.find((d: any) => d.quality === desired && d.url)?.url
    || downloadUrls.find((d: any) => d.url)?.url
    || getBestAudioUrl(song);

  return { url: chosen || null, quality: desired, speed: speedKbps };
};

/**
 * Get audio URL for a specific quality level
 * Falls back to best available if exact quality not found
 */
export const selectAudioUrlByQuality = (song: any, quality: string): string | null => {
  if (!song) return null;

  const downloadUrls = Array.isArray(song.downloadUrl) ? song.downloadUrl : [];
  if (downloadUrls.length === 0) {
    return getBestAudioUrl(song);
  }

  // Try to find exact quality match
  const exactMatch = downloadUrls.find((d: any) => d.quality === quality && d.url);
  if (exactMatch?.url) {
    console.log(`[Audio] Selected ${quality} for quality`);
    return exactMatch.url;
  }

  // Fall back to best available
  const fallback = getBestAudioUrl(song);
  console.warn(`[Audio] Quality ${quality} not available, using fallback`);
  return fallback;
};

/**
 * Get all available audio qualities for a song
 */
export const getAvailableQualities = (song: any): string[] => {
  if (!song || !Array.isArray(song.downloadUrl)) {
    return [];
  }
  return song.downloadUrl
    .filter((d: any) => d.quality && d.url)
    .map((d: any) => d.quality)
    .sort((a: string, b: string) => {
      // Sort by quality level: 12kbps, 48kbps, 96kbps, 160kbps, 320kbps
      const quality_order = ['12kbps', '48kbps', '96kbps', '160kbps', '320kbps'];
      return quality_order.indexOf(a) - quality_order.indexOf(b);
    });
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
