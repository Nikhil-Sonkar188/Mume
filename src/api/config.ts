export const API_BASE_URL = 'https://saavn.sumit.co';

export const endpoints = {
  search: '/api/search',
  searchSongs: '/api/search/songs',
  searchAlbums: '/api/search/albums',
  searchArtists: '/api/search/artists',
  searchPlaylists: '/api/search/playlists',
};

export const getFullURL = (endpoint: string, params?: Record<string, any>): string => {
  // ensure exactly one slash between base and endpoint
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${API_BASE_URL}${normalizedEndpoint}`;
  
  if (params) {
    const queryString = new URLSearchParams(params).toString();
    url += `?${queryString}`;
  }
  
  return url;
};
