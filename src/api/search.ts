import { API_BASE_URL, endpoints } from './config';
import {
  Song,
  Album,
  Artist,
  Playlist,
  SearchResponse,
  GeneralSearchResponse,
} from './types';

/**
 * General search across all content types
 */
export const searchAll = async (
  query: string
): Promise<GeneralSearchResponse> => {
  try {
    const url = `${API_BASE_URL}${endpoints.search}?query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GeneralSearchResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching all:', error);
    throw error;
  }
};

/**
 * Search for songs
 */
export const searchSongs = async (
  query: string,
  page: number = 1
): Promise<SearchResponse<Song>> => {
  try {
    let url = `${API_BASE_URL}${endpoints.searchSongs}?query=${encodeURIComponent(
      query
    )}`;
    if (page && page > 1) {
      url += `&page=${page}`;
    }

    console.log('[searchSongs] Fetching from URL:', url);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Normalize response: some endpoints return { success, data: { total, start, results: Song[] } }
    const raw: any = await response.json();
    console.log('[searchSongs] Raw API response:', raw);
    
    const results: Song[] = (raw?.data?.results as any[]) || (raw?.data as any) || [];
    const total: number = raw?.data?.total ?? results.length;
    
    console.log('[searchSongs] Parsed results count:', results.length);
    if (results.length > 0) {
      console.log('[searchSongs] First result:', results[0]);
      console.log('[searchSongs] First result has downloadUrl?', !!results[0].downloadUrl);
    }
    
    return { success: raw?.success ?? false, data: results, total };
  } catch (error) {
    console.error('Error searching songs:', error);
    throw error;
  }
};

/**
 * Search for albums
 */
export const searchAlbums = async (
  query: string,
  page: number = 1
): Promise<SearchResponse<Album>> => {
  try {
    let url = `${API_BASE_URL}${endpoints.searchAlbums}?query=${encodeURIComponent(
      query
    )}`;
    if (page && page > 1) {
      url += `&page=${page}`;
    }
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // API returns { success, data: { total, start, results: Album[] } }
    const raw: any = await response.json();
    const results: Album[] = (raw?.data?.results as any[]) || [];
    const total: number = raw?.data?.total ?? 0;
    return { success: raw?.success ?? false, data: results, total };
  } catch (error) {
    console.error('Error searching albums:', error);
    throw error;
  }
};

/**
 * Search for artists
 */
export const searchArtists = async (
  query: string
): Promise<SearchResponse<Artist>> => {
  try {
    const url = `${API_BASE_URL}${endpoints.searchArtists}?query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SearchResponse<Artist> = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching artists:', error);
    throw error;
  }
};

/**
 * Search for playlists
 */
export const searchPlaylists = async (
  query: string
): Promise<SearchResponse<Playlist>> => {
  try {
    const url = `${API_BASE_URL}${endpoints.searchPlaylists}?query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SearchResponse<Playlist> = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching playlists:', error);
    throw error;
  }
};
