export interface DownloadUrl {
  quality: string;
  link: string;
}

export interface ImageUrl {
  quality: string;
  link: string;
}

export interface Song {
  id: string;
  name?: string;
  title?: string;
  artist?: string;
  primaryArtists?: string;
  album?: {
    id: string;
    name: string;
    url?: string;
  };
  year?: string;
  duration: string | number;
  image?: string;
  downloadUrl?: DownloadUrl[];
  url?: string;
  playCount?: string;
  language?: string;
  hasLyrics?: string;
  explicitContent?: number;
  copyright?: string;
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
