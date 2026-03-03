export const API_BASE_URL = 'https://saavn.sumit.co/';

export const endpoints = {
  search: '/api/search',
  searchSongs: '/api/search/songs',
  searchAlbums: '/api/search/albums',
  searchArtists: '/api/search/artists',
  searchPlaylists: '/api/search/playlists',
};

export const getFullURL = (endpoint: string, params?: Record<string, any>): string => {
  let url = `${API_BASE_URL}${endpoint}`;
  
  if (params) {
    const queryString = new URLSearchParams(params).toString();
    url += `?${queryString}`;
  }
  
  return url;
};
