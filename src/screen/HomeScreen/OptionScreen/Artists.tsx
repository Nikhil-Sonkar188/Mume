import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import SortModal from "../../../Modal_Component/sort";
import { SORT_OPTIONS } from "../../../Constants/filter";
import ArtistMenu, { Artist } from "../../../Modal_Component/artist_menu";
import { getFullURL, endpoints } from "../../../api";
import { getBestImage } from "../../../utils/image";
import Separator from "../../../components/seperator";

// The API doesn't support listing all artists directly.
// We'll iterate through the alphabet, performing paginated searches for
// each letter and appending results as the user scrolls.

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

// Local extended artist item (we augment modal's `Artist` with API fields)
// counts start undefined until detail fetch completes
// `albums`/`songs` from Artist type are already optional, but we
// allow them to be undefined here as well

type ArtistItem = Artist & {
    origId?: string | number;
    type?: string;
};

export default function ArtistsScreen() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const [sortVisible, setSortVisible] = useState(false);
    const [selectedSort, setSelectedSort] = useState("Artist");
    const [artistOptionsVisible, setArtistOptionsVisible] = useState(false);
    const [activeArtist, setActiveArtist] = useState<Artist | null>(null);
    const [artists, setArtists] = useState<ArtistItem[]>([]);
    const seenIdsRef = useRef<Set<string>>(new Set());
    const fetchedDetailsRef = useRef<Set<string>>(new Set());


    // sorted/displayed list depending on selectedSort
    const displayedArtists = React.useMemo(() => {
        const arr = [...artists];
        const compare = (a: ArtistItem, b: ArtistItem) =>
            a.title.localeCompare(b.title);
        switch (selectedSort) {
            case "Descending":
                return arr.sort((a, b) => compare(b, a));
            case "Artist":
            case "Ascending":
            default:
                return arr.sort(compare);
        }
    }, [artists, selectedSort]);
    // pagination states
    const [letterIndex, setLetterIndex] = useState(0);
    const [page, setPage] = useState(1);
    const [fetching, setFetching] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const loadMore = async () => {
        if (fetching || !hasMore) return;
        setFetching(true);
        setErrorMessage(null);

        try {
            const query = ALPHABET[letterIndex];
            const url = getFullURL(endpoints.searchArtists, { query, page });
            console.warn('fetching artists:', url);
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();
            // structure per docs: { success, data: { total, start, results: [...]}}
            const results: any[] = json?.data?.results || [];
            const total: number = json?.data?.total ?? 0;
            const start: number = json?.data?.start ?? 0;

            const mapped: ArtistItem[] = [];
            results.forEach((a: any, i: number) => {
                const origId = a.id ?? a.name ?? String(i);
                if (seenIdsRef.current.has(origId)) return; // skip duplicates
                seenIdsRef.current.add(origId);
                mapped.push({
                    id: `${origId}-${letterIndex}-${page}-${i}`,
                    origId,
                    title: a.name ?? 'Unknown',
                    // we don't trust the count from the search endpoint, let
                    // detail fetch populate it instead
                    albums: undefined,
                    songs: undefined,
                    image: getBestImage(a.image ?? a.image?.url ?? a.image?.link),
                    type: a.type ?? 'artist',
                });
            });
            if (mapped.length) {
                setArtists((prev) => [...prev, ...mapped]);
                // immediately fetch details for new entries so counts aren't zero
                mapped.forEach(m => {
                    if (m.origId) {
                        // fire-and-forget, the fetchArtistDetails function handles dedup
                        fetchArtistDetails(String(m.origId));
                    }
                });
            }

            if (start + results.length >= total) {
                // finished this letter, advance
                const nextLetter = letterIndex + 1;
                if (nextLetter < ALPHABET.length) {
                    setLetterIndex(nextLetter);
                    setPage(1);
                } else {
                    setHasMore(false);
                }
            } else {
                setPage((p) => p + 1);
            }
        } catch (err: any) {
            const msg = err?.message ? String(err.message) : 'Unknown error';
            setErrorMessage(msg);
            console.warn('Error loading artists:', msg);
        } finally {
            setFetching(false);
        }
    };

    // keep track of how many times we've tried to fetch details for an artist
    const fetchAttemptsRef = useRef<Map<string, number>>(new Map());

    const fetchArtistDetails = async (origId: string) => {
        if (!origId) return;

        // if we've already successfully fetched once, skip
        if (fetchedDetailsRef.current.has(origId)) return;

        // abort if too many failures
        const attempts = fetchAttemptsRef.current.get(origId) || 0;
        if (attempts >= 2) {
            // give up after 2 tries
            fetchedDetailsRef.current.add(origId);
            return;
        }

        try {
            const url = getFullURL(`/api/artists/${origId}`);
            console.warn('fetching artist detail:', url);
            const res = await fetch(url);
            if (!res.ok) {
                // log only on client errors; server errors can be transient
                if (res.status < 500) {
                    console.warn('artist detail fetch failed', res.status);
                    fetchedDetailsRef.current.add(origId);
                } else {
                    console.warn('artist detail server error', res.status);
                    // allow retry by not adding to fetchedDetailsRef
                }
                fetchAttemptsRef.current.set(origId, attempts + 1);
                return;
            }
            const json = await res.json();
            const data = json?.data ?? json;
            const songsCount = Array.isArray(data?.songs) ? data.songs.length : (data?.topSongs ? data.topSongs.length : undefined);
            const albumsCount = Array.isArray(data?.topAlbums) ? data.topAlbums.length : undefined;

            setArtists((prev) => prev.map((it) => {
                if (String(it.origId) !== String(origId)) return it;
                return {
                    ...it,
                    songs: typeof songsCount === 'number' ? songsCount : it.songs,
                    albums: typeof albumsCount === 'number' ? albumsCount : it.albums,
                    image: it.image || (Array.isArray(data?.image) ? data.image[0]?.url : data?.image),
                } as Artist;
            }));

            fetchedDetailsRef.current.add(origId);
        } catch (e) {
            console.warn('error fetching artist detail', e);
            // mark attempt and allow retry if under limit
            fetchAttemptsRef.current.set(origId, attempts + 1);
            if (attempts + 1 >= 2) {
                fetchedDetailsRef.current.add(origId);
            }
        }
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
        viewableItems.forEach((v: any) => {
            const orig = v?.item?.origId;
            if (orig) fetchArtistDetails(orig);
        });
    }).current;

    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

    useEffect(() => {
        // load first page on mount
        loadMore();
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.count, { color: theme.text }]}>{fetching && artists.length === 0 ? 'Loading...' : `${artists.length} artists`}</Text>

                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setSortVisible(true)}
                >
                    <Text style={styles.sortText}>{selectedSort}</Text>
                    <Ionicons name="swap-vertical" size={16} color="#FF7A00" />
                </TouchableOpacity>

                {/* Sort popup */}
                <SortModal
                    visible={sortVisible}
                    options={SORT_OPTIONS}
                    selected={selectedSort}
                    onClose={() => setSortVisible(false)}
                    onSelect={(opt) => setSelectedSort(opt)}
                />
            </View>
            <Separator />
            {/* Artists List */}
            <FlatList
                data={displayedArtists}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 24 }}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() =>
                    fetching ? <ActivityIndicator style={{ margin: 16 }} color="#FF7A00" /> : null
                }
                renderItem={({ item }) => (
                    <View>
                        <TouchableOpacity
                            style={styles.artistRow}
                            activeOpacity={0.7}
                            onPress={() => navigation.navigate('AlbumDetails', { album: item })}
                        >
                            <Image source={{ uri: item.image || 'https://via.placeholder.com/100' }} style={styles.avatar} />

                            <View style={styles.artistInfo}>
                                <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
                                    {item.title}
                                </Text>
                                <Text style={styles.meta} numberOfLines={1}>
                                    {item.albums != null ? item.albums : '–'} Album{item.albums === 1 ? '' : 's'} | {item.songs != null ? item.songs : '–'} Songs
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() => {
                                    setActiveArtist(item);
                                    setArtistOptionsVisible(true);
                                }}
                            >
                                <Ionicons
                                    name="ellipsis-vertical"
                                    size={18}
                                    color="#777"
                                />
                            </TouchableOpacity>
                        </TouchableOpacity>

                    </View>
                )}
            />
            <ArtistMenu
                visible={artistOptionsVisible}
                artist={activeArtist ?? undefined}
                onClose={() => setArtistOptionsVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    artistRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 12,
    },
    artistInfo: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: "600",
    },
    meta: {
        fontSize: 12,
        color: "#777",
        marginTop: 2,
    },
});
