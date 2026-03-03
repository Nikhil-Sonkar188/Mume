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
  query: string
): Promise<SearchResponse<Song>> => {
  try {
    const url = `${API_BASE_URL}${endpoints.searchSongs}?query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SearchResponse<Song> = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching songs:', error);
    throw error;
  }
};

/**
 * Search for albums
 */
export const searchAlbums = async (
  query: string
): Promise<SearchResponse<Album>> => {
  try {
    const url = `${API_BASE_URL}${endpoints.searchAlbums}?query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SearchResponse<Album> = await response.json();
    return data;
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
