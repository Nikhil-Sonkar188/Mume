import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import PlayButton from "../../../components/PlayButton";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import SortModal from "../../../Modal_Component/sort";
import MenuModal, { Song } from "../../../Modal_Component/menu";
import Queue from "../../../Modal_Component/Queue";
import { addToQueue, removeFromQueue } from "../../../store/queueSlice";
import { selectUpcomingSongs } from "../../../store/selectors/queueSelectors";
import { setSong, togglePlay, setIsPlaying } from "../../../store/playerSlice";
import { SORT_OPTIONS } from "../../../Constants/filter";
import Separator from "../../../components/seperator";
import { searchSongs } from "../../../api/search";
import type { DownloadUrl } from "../../../api/types";

interface SongData extends Song {
    durationSeconds?: number;
    downloadUrl?: DownloadUrl[];
}

interface QueueSong {
    id: string;
    title: string;
    artist: string;
    image: string;
    duration: number;
    downloadUrl?: any[];
}

export default function App() {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();
    const { theme } = useTheme();
    const upcomingSongs = useSelector(selectUpcomingSongs);
    const allQueueSongs = useSelector((state: any) => {
        const queueSongs = state.queue?.songs;
        return Array.isArray(queueSongs) ? queueSongs : [];
    });
    const currentlyPlayingSong = useSelector((state: any) => state.player.currentSong);
    const isPlaying = useSelector((state: any) => state.player.isPlaying);
    const [sortVisible, setSortVisible] = useState(false);
    const [selectedSort, setSelectedSort] = useState("Ascending");
    const [optionsVisible, setOptionsVisible] = useState(false);
    const [activeSong, setActiveSong] = useState<Song | null>(null);
    const [queueVisible, setQueueVisible] = useState(false);
    const [pressedSongId, setPressedSongId] = useState<string | null>(null); // Track play button press
    const [songs, setSongs] = useState<SongData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [songIds, setSongIds] = useState<Set<string>>(new Set());
    const [page, setPage] = useState<number>(1);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

    useEffect(() => {
        fetchSongs(1);
    }, []);

    const fetchSongs = async (pageNum: number = 1) => {
        try {
            if (pageNum === 1) {
                setLoading(true);
            } else {
                setIsLoadingMore(true);
            }
            setError(null);

            const response = await searchSongs("a", pageNum);
            console.log('[fetchSongs] API response received:', response);
            console.log('[fetchSongs] response.data type:', typeof response.data, 'Is array?', Array.isArray(response.data));

            // Handle the API response structure - data might be an array or nested
            const songList = Array.isArray(response.data)
                ? response.data
                : (response.data as any)?.results || [];

            console.log('[fetchSongs] songList length:', songList.length);

            if (songList.length > 0) {
                console.log('[fetchSongs] First song:', songList[0]);
                console.log('[fetchSongs] First song has downloadUrl?', !!songList[0].downloadUrl);
                console.log('[fetchSongs] First song downloadUrl type:', typeof songList[0].downloadUrl);
                console.log('[fetchSongs] First song downloadUrl:', songList[0].downloadUrl);
            }

            if (songList && songList.length > 0) {
                // Format songs
                const formattedSongs: SongData[] = songList
                    .map((song: any) => {
                        // Extract image URL - handle array or string format
                        let imageUrl = "https://via.placeholder.com/200";
                        if (song.image && Array.isArray(song.image) && song.image.length > 0) {
                            // Get the highest quality image (last one)
                            imageUrl = song.image[song.image.length - 1]?.url || song.image[0]?.url || imageUrl;
                        } else if (typeof song.image === 'string') {
                            imageUrl = song.image;
                        }

                        // Extract artist from song.artists.primary array
                        let artist = "Unknown Artist";

                        if (song.artists && song.artists.primary && Array.isArray(song.artists.primary) && song.artists.primary.length > 0) {
                            // Get primary artists
                            artist = song.artists.primary
                                .map((a: any) => a.name)
                                .filter((name: string) => name)
                                .join(", ");
                        } else if (song.artists && song.artists.all && Array.isArray(song.artists.all) && song.artists.all.length > 0) {
                            // Fallback to all artists
                            artist = song.artists.all
                                .filter((a: any) => a.role === 'singer' || a.role === 'music' || a.role === 'primary_artists')
                                .map((a: any) => a.name)
                                .filter((name: string) => name)
                                .slice(0, 2)  // Limit to first 2 artists
                                .join(", ");
                        }

                        const title = song.name || song.title || "Unknown";

                        // Format duration from seconds to MM:SS format
                        const durationInSeconds = typeof song.duration === 'string'
                            ? parseInt(song.duration)
                            : song.duration;
                        const minutes = Math.floor(durationInSeconds / 60);
                        const seconds = durationInSeconds % 60;
                        const formattedDuration = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

                        return {
                            id: song.id,
                            title: title,
                            artist: artist,
                            duration: formattedDuration,
                            image: imageUrl,
                            durationSeconds: durationInSeconds,
                            downloadUrl: song.downloadUrl, // Include downloadUrl for quality selection
                        };
                    });

                if (pageNum === 1) {
                    // first page: replace
                    setSongs(formattedSongs.sort((a, b) => a.title.localeCompare(b.title)));
                    setSongIds(new Set(formattedSongs.map(s => s.id)));
                    setPage(1);
                } else {
                    // append unique
                    const uniqueSongs = formattedSongs.filter(s => !songIds.has(s.id));
                    if (uniqueSongs.length > 0) {
                        const newIds = new Set(songIds);
                        uniqueSongs.forEach(s => newIds.add(s.id));
                        setSongIds(newIds);
                        setSongs(prev => [...prev, ...uniqueSongs].sort((a, b) => a.title.localeCompare(b.title)));
                        setPage(pageNum);
                    }
                }
            } else if (pageNum === 1 && songs.length === 0) {
                setError("No songs found");
            }
        } catch (err) {
            console.error("Error fetching songs:", err);
            setError("Error loading songs. Please try again.");
        } finally {
            setLoading(false);
            setIsLoadingMore(false);
        }
    };

    const sortedSongs = React.useMemo(() => {
        const arr = [...songs];
        const cmpTitle = (x: SongData, y: SongData) => (x.title || '').localeCompare(y.title || '');
        const cmpArtist = (x: SongData, y: SongData) => (x.artist || '').localeCompare(y.artist || '');
        const cmpAlbum = (x: SongData, y: SongData) => ((x as any).album?.name || '').localeCompare(((y as any).album?.name || ''));
        const cmpYear = (x: SongData, y: SongData) => {
            const a = Number((x as any).year) || 0;
            const b = Number((y as any).year) || 0;
            return a - b;
        };

        switch (selectedSort) {
            case 'Descending':
                return arr.sort((a, b) => cmpTitle(b, a));
            case 'Artist':
                return arr.sort((a, b) => cmpArtist(a, b));
            case 'Album':
                return arr.sort((a, b) => cmpAlbum(a, b));
            case 'Year':
                return arr.sort((a, b) => cmpYear(a, b));
            case 'Date Added':
            case 'Date Modified':
            case 'Composer':
            case 'Ascending':
            default:
                return arr.sort((a, b) => cmpTitle(a, b));
        }
    }, [songs, selectedSort]);

    const handleLoadMore = () => {
        if (!isLoadingMore && !loading) {
            fetchSongs(page + 1);
        }
    };

    const handlePlayButtonPress = (item: SongData) => {
        console.log('[Songs.handlePlayButtonPress] START - item:', item.title);
        console.log('[Songs.handlePlayButtonPress] Current Redux state before dispatch:');
        console.log('[Songs.handlePlayButtonPress] - currentlyPlayingSong:', currentlyPlayingSong?.title);
        console.log('[Songs.handlePlayButtonPress] - isPlaying:', isPlaying);

        // Set pressed song ID immediately for instant visual feedback
        console.log('[Songs.handlePlayButtonPress] Setting pressedSongId to:', item.id);
        setPressedSongId(item.id);

        // Set song in Redux
        console.log('[Songs.handlePlayButtonPress] Dispatching setSong...');
        dispatch(setSong({
            id: item.id,
            title: item.title,
            artist: item.artist,
            image: item.image,
            duration: item.durationSeconds || 0,
            downloadUrl: item.downloadUrl,
        } as any));

        // Set isPlaying to true (not toggle) - ensures it's always playing
        console.log('[Songs.handlePlayButtonPress] Dispatching setIsPlaying(true)...');
        dispatch(setIsPlaying(true));

        console.log('[Songs.handlePlayButtonPress] Done - song should play in MiniPlayer');
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.count, { color: theme.text }]}>{songs.length} songs</Text>

                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setSortVisible(true)}
                >
                    <Text style={styles.sortText}>{selectedSort}</Text>
                    <Ionicons name="swap-vertical" size={16} color={theme.text} />
                </TouchableOpacity>

                {/* inline popup */}
                <SortModal
                    visible={sortVisible}
                    options={SORT_OPTIONS}
                    selected={selectedSort}
                    onClose={() => setSortVisible(false)}
                    onSelect={(opt) => {
                        setSelectedSort(opt);
                        setSortVisible(false);
                    }}
                />
            </View>
            <Separator />

            {/* Inline loading indicator below the separator (matches Artists UI) */}
            {loading && songs.length === 0 && (
                <View style={styles.inlineLoading}>
                    <ActivityIndicator size="small" color={theme.primary || "#FF7A00"} />
                </View>
            )}

            {/* Error State */}
            {error && !loading && (
                <View style={styles.centerContainer}>
                    <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryBtn}
                        onPress={() => fetchSongs()}
                    >
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Songs List */}
            {!loading && !error && (
                <FlatList
                    data={sortedSongs}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingBottom: 24 }}
                    showsVerticalScrollIndicator={false}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.4}
                    ListFooterComponent={
                        isLoadingMore ? (
                            <View style={styles.loadingFooter}>
                                <ActivityIndicator size="small" color={theme.primary || "#FF7A00"} />
                            </View>
                        ) : null
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.songRow}
                            onPress={() => {
                                navigation.navigate('Player', {
                                    song: {
                                        id: item.id,
                                        title: item.title,
                                        artist: item.artist,
                                        image: item.image,
                                        duration: item.durationSeconds || 0,
                                        downloadUrl: item.downloadUrl, // Include downloadUrl for quality selection
                                    }
                                });
                            }}
                        >
                            <Image source={{ uri: item.image || 'https://via.placeholder.com/100' }} style={styles.cover} />

                            <View style={styles.songInfo}>
                                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                                    {item.title}
                                </Text>
                                <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>
                                    {item.artist.length > 20 ? item.artist.substring(0, 20) + '...' : item.artist}  |  {item.duration}
                                </Text>
                            </View>

                            {/* example: give smaller icon in list rows */}
                            {isPlaying && currentlyPlayingSong?.id === item.id ? (
                                <TouchableOpacity 
                                    activeOpacity={0.7}
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        dispatch(setIsPlaying(false));
                                    }}
                                >
                                    <Ionicons name="pause" size={24} color="#FF9538" style={{ marginRight: 10 }} />
                                </TouchableOpacity>
                            ) : (
                                <View onStartShouldSetResponder={() => true} onResponderRelease={() => null}>
                                    <PlayButton
                                        size={20}
                                        onPress={() => handlePlayButtonPress(item)}
                                        isPlaying={(pressedSongId === item.id) || (isPlaying && currentlyPlayingSong?.id === item.id)}
                                        showPauseIcon={false}
                                    />
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={(e) => {
                                    e.stopPropagation();
                                    setActiveSong(item);
                                    setOptionsVisible(true);
                                }}
                            >
                                <Ionicons
                                    name="ellipsis-vertical"
                                    size={18}
                                    color={theme.text}
                                />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    )}
                />
            )}

            {/* Options sheet for selected song */}
            <MenuModal
                visible={optionsVisible}
                song={activeSong ?? undefined}
                onClose={() => setOptionsVisible(false)}
                onAddToQueue={(song) => {
                    console.log(`[Songs] Adding to queue:`, song);
                    const originalSong = songs.find(s => s.id === song.id);
                    if (originalSong) {
                        const queueSongData: QueueSong = {
                            id: song.id,
                            title: song.title,
                            artist: song.artist,
                            image: song.image,
                            duration: originalSong.durationSeconds || 0,
                            downloadUrl: originalSong.downloadUrl, // Include audio URLs
                        };
                        dispatch(addToQueue(queueSongData));
                        setQueueVisible(true);
                        console.log(`[Songs] Song added to queue successfully`);
                    }
                    setOptionsVisible(false);
                }}
            />

            {/* Queue Modal */}
            <Queue
                visible={queueVisible}
                currentSong={currentlyPlayingSong}
                upcomingSongs={allQueueSongs}
                onClose={() => setQueueVisible(false)}
                onPlay={(song) => {
                    const durationInSeconds = typeof song.duration === 'string'
                        ? parseInt(song.duration, 10)
                        : song.duration;
                    const minutes = Math.floor(durationInSeconds / 60);
                    const seconds = durationInSeconds % 60;
                    const formattedDuration = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

                    navigation.navigate('Player', {
                        song: {
                            id: song.id,
                            title: song.title,
                            artist: song.artist,
                            image: song.image,
                            duration: durationInSeconds,
                            downloadUrl: song.downloadUrl, // Include downloadUrl for quality selection
                        }
                    });
                    setQueueVisible(false);
                }}
                onRemoveFromQueue={(index) => {
                    dispatch(removeFromQueue(index));
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    header: {
        position: "relative",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 10,
        paddingTop: 20,
        paddingBottom: 10,
    },
    count: {
        fontSize: 18,
        fontWeight: "600",
    },
    sortBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    sortText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FF7A00",
    },
    songRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    cover: {
        width: 52,
        height: 52,
        borderRadius: 15,
        marginRight: 12,
    },
    songInfo: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: "600",
    },
    meta: {
        fontSize: 12,
        marginTop: 2,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "500",
    },
    inlineLoading: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 16,
    },
    retryBtn: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        backgroundColor: "#FF7A00",
        borderRadius: 8,
    },
    retryText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    loadingFooter: {
        paddingVertical: 16,
        alignItems: "center",
    },
});