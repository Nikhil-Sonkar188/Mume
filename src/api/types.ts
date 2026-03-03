export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  image: string;
  url?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year?: number;
  image: string;
  songs?: number;
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  bio?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  image: string;
  songs?: number;
}

export interface SearchResponse<T> {
  data: T[];
  total: number;
  success: boolean;
}

export interface GeneralSearchResponse {
  songs?: Song[];
  albums?: Album[];
  artists?: Artist[];
  playlists?: Playlist[];
  success: boolean;
}
