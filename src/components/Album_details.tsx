import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from "react-native";
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import PlayButton from "./PlayButton";
import Separator from "./seperator";
import { useTheme } from "../theme/ThemeContext";
import { getBestImage } from "../utils/image";
import { setSong, setIsPlaying } from "../store/playerSlice";
import { addToQueue } from "../store/queueSlice";
type Song = {
  id: string;
  title: string;
  artist: string;
  duration?: string;
  image?: string;
  downloadUrl?: any[];
};


const AlbumDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { album } = route.params;
  const { theme, isDark } = useTheme();
  const dispatch = useDispatch();
  const currentlyPlayingSong = useSelector((state: any) => state.player.currentSong);
  const isPlaying = useSelector((state: any) => state.player.isPlaying);

  const [songs, setSongs] = useState<Song[]>([]);
  const [pressedSongId, setPressedSongId] = useState<string | null>(null);

  // If this screen was opened for an artist (we store origId), fetch artist's songs and albums
  useEffect(() => {
    console.log('AlbumDetails screen opened with album:', album);
    const loadArtistDetails = async () => {
      try {
        if (album?.origId) {
          const id = String(album.origId);

          if (album?.artist === 'Unknown') {
            // if we don't know whether this is an artist or album, we'll try album fetch first
          }

          // determine if the passed object came from an artist search or album search
          // artists responses include a `type` or the calling code passes artist info,
          // but easiest check is presence of `album.artist` vs `album.year` etc.

          if (isArtist) {
            // artist selected, fetch artist's songs
            const songsUrl = `https://saavn.sumit.co/api/artists/${id}/songs`;
            const sRes = await fetch(songsUrl);
            if (sRes.ok) {
              const sJson = await sRes.json();
              const sList = sJson?.data?.songs || sJson?.data || [];
              const mappedSongs: Song[] = (sList || []).map((s: any) => ({
                id: s.id ?? s.name ?? String(Math.random()),
                title: s.name ?? s.title ?? 'Unknown',
                duration: s.duration ? String(s.duration) : undefined,
                image: getBestImage(s.image ?? s.image?.url ?? s.image?.link),
                artist: s.artists?.primary?.[0]?.name ?? album?.title ?? 'Unknown',
                downloadUrl: s.downloadUrl,
              }));
              setSongs(mappedSongs);
            }
          } else {
            // it's an album: fetch track list from album endpoint
            
            const aRes = await fetch(`https://saavn.sumit.co/api/albums?id=${encodeURIComponent(id)}`);
            if (aRes.ok) {
              const aJson = await aRes.json();
              console.log('album detail response', aJson);
              const data = aJson?.data || aJson;
              // normalize possible locations for the song array
              let sList: any[] = [];
              if (Array.isArray(data?.songs)) {
                sList = data.songs;
              } else if (Array.isArray(data?.songs?.data)) {
                sList = data.songs.data;
              } else if (Array.isArray(data?.tracks)) {
                sList = data.tracks;
              } else if (Array.isArray(data?.tracks?.data)) {
                sList = data.tracks.data;
              }
              console.log('normalized song list', sList);
              if (!sList.length) {
                console.warn('album details returned no songs, response:', aJson);
              }
              const mappedSongs: Song[] = (sList || []).map((s: any) => ({
                id: s.id ?? s.name ?? String(Math.random()),
                title: s.name ?? s.title ?? 'Unknown',
                duration: s.duration ? String(s.duration) : undefined,
                image: getBestImage(s.image ?? s.image?.url ?? s.image?.link),
                artist: s.artists?.primary?.[0]?.name ?? album?.artist ?? 'Unknown',
                downloadUrl: s.downloadUrl,
              }));
              console.log('mapped album songs', mappedSongs);
              setSongs(mappedSongs);
            } else {
              console.warn('album detail fetch failed', aRes.status);
            }
          }
        }
      } catch (e) {
        console.warn('Error loading artist details', e);
      }
    };

    loadArtistDetails();
  }, [album]);

  const parseDurationToSeconds = (d?: string | number): number => {
    if (d == null) return 0;
    if (typeof d === 'number') return Math.max(0, Math.floor(d));
    const s = String(d).trim();
    // format mm:ss or m:ss or hh:mm:ss
    if (/^\d+:\d{2}:\d{2}$/.test(s)) {
      const [h, m, sec] = s.split(':').map(Number);
      return h * 3600 + m * 60 + sec;
    }
    if (/^\d+:\d{2}$/.test(s)) {
      const [m, sec] = s.split(':').map(Number);
      return m * 60 + sec;
    }
    // numeric string (seconds)
    const n = Number(s);
    if (!Number.isNaN(n)) return Math.max(0, Math.floor(n));
    return 0;
  };

  const isArtist = album?.type === 'artist';

  const handlePlayButtonPress = (item: Song) => {
    console.log('[AlbumDetails.handlePlayButtonPress] Playing:', item.title);
    setPressedSongId(item.id);
    dispatch(setSong({
      id: item.id,
      title: item.title,
      artist: item.artist,
      image: item.image,
      duration: item.duration ? parseInt(item.duration) : 0,
      downloadUrl: item.downloadUrl || [],
    } as any));
    dispatch(setIsPlaying(true));
  };

  const handlePlayAllSongs = () => {
    if (validSongs.length === 0) return;
    
    const firstSong = validSongs[0];
    console.log('[AlbumDetails.handlePlayAllSongs] Playing first song:', firstSong.title);
    
    // Set first song as current
    dispatch(setSong({
      id: firstSong.id,
      title: firstSong.title,
      artist: firstSong.artist,
      image: firstSong.image,
      duration: firstSong.duration ? parseInt(firstSong.duration) : 0,
      downloadUrl: firstSong.downloadUrl || [],
    } as any));
    dispatch(setIsPlaying(true));
    
    // Add remaining songs to queue
    if (validSongs.length > 1) {
      validSongs.slice(1).forEach((song) => {
        const durationInSeconds = song.duration ? parseInt(song.duration) : 0;
        dispatch(addToQueue({
          id: song.id,
          title: song.title,
          artist: song.artist,
          image: song.image,
          duration: durationInSeconds,
          downloadUrl: song.downloadUrl || [],
        } as any));
      });
      console.log('[AlbumDetails.handlePlayAllSongs] Added', validSongs.length - 1, 'songs to queue');
    }
  };

  const handleShuffleSongs = () => {
    if (validSongs.length === 0) return;
    
    // Shuffle the songs array
    const shuffled = [...validSongs].sort(() => Math.random() - 0.5);
    const firstSong = shuffled[0];
    
    console.log('[AlbumDetails.handleShuffleSongs] Playing random song:', firstSong.title);
    
    // Set first song as current
    dispatch(setSong({
      id: firstSong.id,
      title: firstSong.title,
      artist: firstSong.artist,
      image: firstSong.image,
      duration: firstSong.duration ? parseInt(firstSong.duration) : 0,
      downloadUrl: firstSong.downloadUrl || [],
    } as any));
    dispatch(setIsPlaying(true));
    
    // Add remaining songs to queue in random order
    if (shuffled.length > 1) {
      shuffled.slice(1).forEach((song) => {
        const durationInSeconds = song.duration ? parseInt(song.duration) : 0;
        dispatch(addToQueue({
          id: song.id,
          title: song.title,
          artist: song.artist,
          image: song.image,
          duration: durationInSeconds,
          downloadUrl: song.downloadUrl || [],
        } as any));
      });
      console.log('[AlbumDetails.handleShuffleSongs] Added', shuffled.length - 1, 'songs to queue in random order');
    }
  };

  const validSongs = React.useMemo(() => songs.filter(song => song.artist && song.artist !== 'Unknown'), [songs]);

  const totalDuration = React.useMemo(() => {
    const totalSeconds = validSongs.reduce((acc, s) => acc + parseDurationToSeconds(s.duration), 0);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const sec = totalSeconds % 60;
    const hh = h.toString().padStart(2, '0');
    const mm = m.toString().padStart(2, '0');
    const ss = sec.toString().padStart(2, '0');
    return h > 0 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
  }, [validSongs]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
           <Feather name="arrow-left" size={24} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="search" size={24} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <AntDesign name="ellipsis" size={12} color={theme.text} style={{borderWidth: 1,borderColor: theme.text,borderRadius: 24,padding: 5,}}/>
            </TouchableOpacity>
          </View>
        </View>

        {/* Album Cover */}
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: getBestImage(album?.image) || 'https://via.placeholder.com/280' }}
            style={styles.cover}
          />
        </View>

        {/* Album Info */}
        <View style={styles.infoContainer}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{album?.title || 'Unknown Album'}</Text>
          {/* show artist and year if available */}
          {album?.artist ? (
            <Text style={[styles.artist, { color: theme.text }]} numberOfLines={1}>{album?.artist}</Text>
          ) : null}
          <Text style={[styles.meta, { color: theme.text }]}> 
            {album?.year ? `${album.year}    |    ` : ''}{validSongs.length || album?.songs || 0} Songs    |    {totalDuration}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={styles.shuffleBtn}
            onPress={handleShuffleSongs}
          >
            <Ionicons name="shuffle" size={18} color="#fff" />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.playBtn, { backgroundColor: isDark ? '#35383F' : '#FFF3E8' }]}
            onPress={handlePlayAllSongs}
          >
            <PlayButton size={18} />
            <Text style={styles.playText}>Play</Text>
          </TouchableOpacity>
        </View>
        <Separator />
        {/* Songs Section */}
        <View style={styles.songsSection}>
          <View style={styles.songsHeader}>
            <Text style={[styles.songsTitle, { color: theme.text }]}> {isArtist ? 'Artist Songs' : 'Album Songs'} </Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {validSongs.length === 0 ? (
            <Text style={[styles.noSongsText, { color: theme.text }]}>No songs available</Text>
          ) : (
            <FlatList
              data={validSongs}
              scrollEnabled={false}
              initialNumToRender={validSongs.length}
              maxToRenderPerBatch={validSongs.length}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.songItem, { backgroundColor: isDark ? '#181A20' : theme.background }]}
                  onPress={() => {
                    navigation.navigate('Player', {
                      song: {
                        id: item.id,
                        title: item.title,
                        artist: item.artist,
                        image: item.image,
                        duration: item.duration ? parseInt(item.duration) : 0,
                        downloadUrl: item.downloadUrl || [],
                      }
                    });
                  }}
                >
                  <Image source={{ uri: item.image || 'https://via.placeholder.com/100' }} style={styles.songCover} />
                  <View style={styles.songInfo}>
                    <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                    <Text style={[styles.songArtist, { color: theme.text }]} numberOfLines={1}>{item.artist}</Text>
                  </View>
                  <View style={styles.songActions}>
                    {isPlaying && currentlyPlayingSong?.id === item.id ? (
                      <TouchableOpacity 
                        activeOpacity={0.7}
                        onPress={(e) => {
                          e.stopPropagation();
                          dispatch(setIsPlaying(false));
                        }}
                        style={styles.playIconBtn}
                      >
                        <Ionicons name="pause" size={25} color="#FF9538" style={{margin: 10}}/>
                      </TouchableOpacity>
                    ) : (
                      <View onStartShouldSetResponder={() => true} onResponderRelease={() => null} style={styles.playIconBtn}>
                        <PlayButton
                          size={20}
                          onPress={() => handlePlayButtonPress(item)}
                          isPlaying={(pressedSongId === item.id) || (isPlaying && currentlyPlayingSong?.id === item.id)}
                          showPauseIcon={false}
                        />
                      </View>
                    )}
                    <TouchableOpacity style={styles.menuIconBtn}>
                      <Ionicons name="ellipsis-vertical" size={20} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    marginLeft: 20,
  },
  coverContainer: {
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  cover: {
    width: 280,
    height: 280,
    borderRadius: 50,
  },
  infoContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
    paddingHorizontal: 4,
    textAlign: "center",
  },
  artist: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
    textAlign: "center",
  },
  meta: {
    fontSize: 14,
    lineHeight: 20,
    justifyContent: "center",
    textAlign: "center",

  },
  actionContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  shuffleBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF7A00",
    borderRadius: 24,
    paddingVertical: 12,
    gap: 8,

    shadowColor: "#FF8F2E",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
  },
  shuffleText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  playBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    paddingVertical: 12,
    gap: 8,
  },
  playText: {
    color: "#FF8216",
    fontSize: 14,
    fontWeight: "600",
  },
  songsSection: {
    paddingHorizontal: 16,
  },
  songsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  songsTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF8216",
  },
  songItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,

  
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  songArtist: {
    fontSize: 12,
  },
  songActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  playIconBtn: {
    padding: 1,
  },
  menuIconBtn: {
    padding: 4,
    paddingLeft: 12,
  },
  songCover: {
    width: 50,
    height: 50,
    borderRadius: 18,
    marginRight: 12,
  },
  noSongsText: {
    textAlign: 'center',
    fontSize: 14,
    paddingVertical: 20,
    color: '#777',
  },
});

export default AlbumDetailsScreen;
