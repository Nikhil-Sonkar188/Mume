import React, { useState, useEffect } from "react";
import PlayButton from "../../../components/PlayButton" // imported for potential future play icons
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "../../../theme/ThemeContext";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { setSong, setIsPlaying } from "../../../store/playerSlice";
import { useNavigation } from "@react-navigation/native";

type Album = {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
};

type Artist = {
  id: string;
  name: string;
  image: string;
};

type Song = {
  id: string;
  title: string;
  image: string;
  artist?: string;
  downloadUrl?: any[];
};

export default function App() {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  
  // State for artists starting with 'A'
  const [aArtists, setAArtists] = useState<Artist[]>([]);
  const [aArtistsLoading, setAArtistsLoading] = useState(true);
  
  // State for random songs
  const [randomSongs, setRandomSongs] = useState<Song[]>([]);
  const [randomSongsLoading, setRandomSongsLoading] = useState(true);
  
  // Fetch random songs from Saavn API
  useEffect(() => {
    const fetchRandomSongs = async () => {
      try {
        setRandomSongsLoading(true);
        
        // Popular search queries to get diverse songs
        const queries = ['love', 'night', 'heart', 'dream', 'soul', 'forever', 'light', 'dance', 'music', 'feel'];
        const randomQuery = queries[Math.floor(Math.random() * queries.length)];
        
        const response = await fetch(
          `https://saavn.sumit.co/api/search/songs?query=${randomQuery}&limit=30`
        );
        const data = await response.json();
        
        console.log('Random Songs API Response:', data);
        
        if (data.success && data.data && data.data.results) {
          // Map songs and get best quality images
          let songs = data.data.results
            .map((song: any) => {
              let imageUrl = 'https://via.placeholder.com/150';
              if (song.image && Array.isArray(song.image) && song.image.length > 0) {
                imageUrl = song.image[song.image.length - 1]?.url || song.image[0]?.url || imageUrl;
              }
              
              // Extract artist name(s) from the artists object
              let artistName = 'Unknown';
              
              // Try different artist field locations
              let artistData = song.artists || song.primaryArtists || song.artist;
              
              if (artistData) {
                if (typeof artistData === 'string') {
                  artistName = artistData;
                } else if (Array.isArray(artistData)) {
                  artistName = artistData
                    .map((a: any) => typeof a === 'string' ? a : a.name || a.title || '')
                    .filter(Boolean)
                    .join(', ');
                } else if (typeof artistData === 'object') {
                  // Handle object with primary/featured/all structure
                  let names: string[] = [];
                  
                  if (artistData.primary && Array.isArray(artistData.primary)) {
                    names = artistData.primary.map((a: any) => a.name || a.title || '').filter(Boolean);
                  } else if (artistData.all && Array.isArray(artistData.all)) {
                    names = artistData.all.map((a: any) => a.name || a.title || '').filter(Boolean);
                  } else if (artistData.featured && Array.isArray(artistData.featured)) {
                    names = artistData.featured.map((a: any) => a.name || a.title || '').filter(Boolean);
                  }
                  
                  artistName = names.length > 0 ? names.join(', ') : 'Unknown';
                }
              }
              
              return {
                id: String(song.id),
                title: song.name || song.title || 'Unknown',
                image: imageUrl,
                artist: artistName,
                downloadUrl: song.downloadUrl || [],
              };
            })
            .slice(0, 15); // Show max 15 songs
          
          console.log('Fetched Random Songs:', songs);
          setRandomSongs(songs);
        } else {
          console.warn('Invalid API response structure');
        }
      } catch (error) {
        console.error('Error fetching random songs:', error);
      } finally {
        setRandomSongsLoading(false);
      }
    };
    
    fetchRandomSongs();
  }, []);
  
  // Fetch random artists from Saavn API
  useEffect(() => {
    const fetchRandomArtists = async () => {
      try {
        setAArtistsLoading(true);
        
        // Random letters for diverse artist selection
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        const randomLetter = letters[Math.floor(Math.random() * letters.length)];
        
        // Use the proper Saavn API for artist search
        const response = await fetch(
          `https://saavn.sumit.co/api/search/artists?query=${randomLetter}&limit=30`
        );
        const data = await response.json();
        
        console.log('Artists API Response:', data);
        
        if (data.success && data.data && data.data.results) {
          // Map artists and sort alphabetically
          let filteredArtists = data.data.results
            .map((artist: any) => {
              // Extract best quality image (usually the last one is highest quality)
              let imageUrl = 'https://via.placeholder.com/150';
              if (artist.image && Array.isArray(artist.image) && artist.image.length > 0) {
                // Get the last image (highest quality)
                imageUrl = artist.image[artist.image.length - 1]?.url || artist.image[0]?.url || imageUrl;
              }
              
              return {
                id: String(artist.id),
                name: artist.name,
                image: imageUrl,
              };
            })
            .sort((a: Artist, b: Artist) => a.name.localeCompare(b.name))
            .slice(0, 20); // Show max 20 artists
          
          console.log('Filtered Artists (random):', filteredArtists);
          
          setAArtists(filteredArtists);
        } else {
          console.warn('Invalid API response structure');
        }
      } catch (error) {
        console.error('Error fetching artists:', error);
      } finally {
        setAArtistsLoading(false);
      }
    };
    
    fetchRandomArtists();
  }, []);
  
  // Get recently played songs from downloads (most recent first)
  const downloadedSongs = useAppSelector((state: any) => {
    const downloads = state.downloads?.songs;
    return Array.isArray(downloads) ? downloads : [];
  });
  const recentlyPlayed = downloadedSongs
    .filter((song: any) => song && song.status === 'completed')
    .sort((a: any, b: any) => (b?.downloadedAt || 0) - (a?.downloadedAt || 0))
    .slice(0, 10)
    .map((song: any) => ({
      id: song.id,
      title: song.title,
      subtitle: song.artist,
      image: song.image,
    }));

  const SectionHeader = ({ title }: { title: string }) => (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
      <TouchableOpacity>
        <Text style={styles.seeAll}>See All</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <>
          <SectionHeader title="Recently Played" />
          <FlatList
            data={recentlyPlayed}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <TouchableOpacity 
                onPress={() => {
                  dispatch(setSong({
                    id: item.id,
                    title: item.title,
                    artist: item.subtitle || 'Unknown',
                    image: item.image,
                    duration: 0,
                  } as any));
                  dispatch(setIsPlaying(true));
                  navigation.navigate('Player', {
                    song: {
                      id: item.id,
                      title: item.title,
                      artist: item.subtitle || 'Unknown',
                      image: item.image,
                      duration: 0,
                    }
                  });
                }}
              >
                <View style={styles.albumCard}>
                  <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.albumImage} />
                  <Text style={[styles.albumTitle, { color: theme.text }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.subtitle && (
                    <Text style={[styles.albumSubtitle, { color: theme.text }]} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {/* Artists */}
      {aArtistsLoading ? (
        <>
          <SectionHeader title="Artists" />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#FF7A00" />
          </View>
        </>
      ) : aArtists.length > 0 ? (
        <>
          <SectionHeader title="Artists" />
          <FlatList
            data={aArtists}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.artistCard}
                onPress={() => {
                  navigation.navigate('AlbumDetails', {
                    album: {
                      origId: item.id,
                      title: item.name,
                      image: item.image,
                      type: 'artist'
                    }
                  });
                }}
              >
                <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.artistImage} />
                <Text style={[styles.artistName, { color: theme.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </>
      ) : null}

      {/* Random Songs */}
      {randomSongsLoading ? (
        <>
          <SectionHeader title="Most Played" />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#FF7A00" />
          </View>
        </>
      ) : randomSongs.length > 0 ? (
        <>
          <SectionHeader title="Most Played" />
          <FlatList
            data={randomSongs}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.albumCard}
                onPress={() => {
                  dispatch(setSong({
                    id: item.id,
                    title: item.title,
                    artist: item.artist || 'Unknown',
                    image: item.image,
                    duration: 0,
                    downloadUrl: item.downloadUrl || [],
                  } as any));
                  dispatch(setIsPlaying(true));
                  navigation.navigate('Player', {
                    song: {
                      id: item.id,
                      title: item.title,
                      artist: item.artist || 'Unknown',
                      image: item.image,
                      duration: 0,
                      downloadUrl: item.downloadUrl || [],
                    }
                  });
                }}
              >
                <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.albumImage} />
                <Text style={[styles.albumTitle, { color: theme.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                {item.artist && (
                  <Text style={[styles.albumSubtitle, { color: theme.text }]} numberOfLines={1}>
                    {item.artist}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          />
        </>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF8D2B",
  },
  horizontalList: {
    paddingHorizontal: 10,
  },
  albumCard: {
    width: 120,
    marginRight: 14,
  },
  albumImage: {
    width: 120,
    height: 120,
    borderRadius: 25,
    marginBottom: 8,
  },
  albumTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  albumSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  artistCard: {
    width: 140,
    marginRight: 16,
    alignItems: "center",
  },
  artistImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 8,
  },
  artistName: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 20,
    opacity: 0.6,
  },
  loadingContainer: {
    height: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});