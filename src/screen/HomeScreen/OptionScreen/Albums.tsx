import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import SortModal from "../../../Modal_Component/sort";
import { SORT_OPTIONS } from "../../../Constants/filter";
import Separator from "../../../components/seperator";
import { searchAlbums } from "../../../api";
import { getBestImage } from "../../../utils/image";

type Album = {
  id: string;
  origId?: string;
  title: string;
  artist: string;
  year?: string;
  songs: number;
  image: string;
  type?: string; // 'album' or 'artist' passed along for detail screen
};

// alphabet for paging since the API doesn't support listing all albums directly
const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");


const { width } = Dimensions.get("window");
const CARD_PADDING = 10;
const CARD_SIZE = (width - CARD_PADDING * 3) / 2; // two columns

export default function AlbumsScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [sortVisible, setSortVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState(SORT_OPTIONS[0]);

  const [albums, setAlbums] = useState<Album[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const fetchedAlbumDetails = useRef<Set<string>>(new Set());
  const [letterIndex, setLetterIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [fetching, setFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchAlbumDetails = async (origId: string) => {
    if (!origId || fetchedAlbumDetails.current.has(origId)) return;
    try {
      // API expects id as query parameter, not path segment
      const res = await fetch(`https://saavn.sumit.co/api/albums?id=${encodeURIComponent(origId)}`);
      if (!res.ok) {
        fetchedAlbumDetails.current.add(origId);
        return;
      }
      const json = await res.json();
      const data = json?.data || json;
      const count = Array.isArray(data?.songs) ? data.songs.length : (data.songCount ?? 0);
      setAlbums(prev => prev.map(a => {
        if (a.origId === origId) {
          return { ...a, songs: count };
        }
        return a;
      }));
      fetchedAlbumDetails.current.add(origId);
    } catch (e) {
      console.warn('error fetching album detail', e);
      fetchedAlbumDetails.current.add(origId);
    }
  };

  const loadMore = async () => {
    // fetch next page of search results, starting with letter 'a'
    if (fetching || !hasMore) return;
    setFetching(true);
    try {
      const query = ALPHABET[letterIndex];
      console.warn('searchAlbums query=', query, 'page=', page);
      const resp = await searchAlbums(query + '', page);
      const results: any[] = resp.data || [];
      const total: number = resp.total ?? 0;

      const mapped: Album[] = [];
      results.forEach((a: any, i: number) => {
        // album object uses 'name' field and nested artists
        const origId = a.id ?? a.name ?? String(i);
        if (seenIdsRef.current.has(origId)) return;
        seenIdsRef.current.add(origId);
        const primaryArtist = Array.isArray(a.artists?.primary) && a.artists.primary.length
          ? a.artists.primary[0].name
          : undefined;
        mapped.push({
          id: `${origId}-${letterIndex}-${page}-${i}`,
          origId: origId, // ✅ REQUIRED
          title: a.name ?? 'Unknown',
          artist: primaryArtist ?? 'Unknown',
          year: a.year != null ? String(a.year) : undefined,
          songs: a.songCount ?? 0, // initial fallback
          image: getBestImage(a.image ?? a.image?.url ?? a.image?.link),
          type: 'album',
        });
      });

      if (mapped.length) {
        setAlbums((prev) => [...prev, ...mapped]);
        // once origId exists:
        mapped.forEach((alb) => {
          if (alb.origId) fetchAlbumDetails(alb.origId);
        });
      }

      // advance to next letter when this page returned fewer items than expected
      // (20 is arbitrary, adjust if you know page size) or no items at all
      if (results.length === 0 || results.length < 20) {
        const next = letterIndex + 1;
        if (next < ALPHABET.length) {
          setLetterIndex(next);
          setPage(1);
        } else {
          setHasMore(false);
        }
      } else {
        setPage((p) => p + 1);
      }
    } catch (e) {
      console.warn('error loading albums', e);
    } finally {
      setFetching(false);
    }
  };

  React.useEffect(() => {
    loadMore();
  }, []);

  // whenever albums change we may still need to fetch details for any that were
  // added without a full song count (e.g. page results didn't include songs).
  React.useEffect(() => {
    albums.forEach((a) => {
      if (a.origId && !fetchedAlbumDetails.current.has(a.origId)) {
        fetchAlbumDetails(a.origId);
      }
    });
  }, [albums]);

  const displayed = React.useMemo(() => {
    const arr = [...albums];

    const comparator = (a: Album, b: Album) => {
      switch (selectedSort) {
        case 'Ascending':
          return a.title.localeCompare(b.title);
        case 'Descending':
          return b.title.localeCompare(a.title);
        case 'Artist':
          return a.artist.localeCompare(b.artist);
        case 'Year':
          // numeric compare if possible
          const ay = a.year ? Number(a.year) : 0;
          const by = b.year ? Number(b.year) : 0;
          return ay - by;
        case 'Album':
          // same as ascending title
          return a.title.localeCompare(b.title);
        // other options (Date Added, Date Modified, Composer) not available;
        // fallback to title compare
        default:
          return a.title.localeCompare(b.title);
      }
    };

    return arr.sort(comparator);
  }, [albums, selectedSort]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.count, { color: theme.text }]}> {albums.length} albums</Text>

        <TouchableOpacity style={styles.sortBtn} onPress={() => setSortVisible(true)}>
          <Text style={styles.sortText}>{selectedSort}</Text>
          <Ionicons name="swap-vertical" size={16} color="#FF7A00" />
        </TouchableOpacity>

        <SortModal
          visible={sortVisible}
          options={SORT_OPTIONS}
          selected={selectedSort}
          onClose={() => setSortVisible(false)}
          onSelect={(opt) => setSelectedSort(opt)}
        />
      </View>
      <Separator />
      <FlatList
        data={displayed}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: CARD_PADDING }}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={() => fetching ? <ActivityIndicator style={{ margin: 16 }} /> : null}
        renderItem={({ item }) => {
          const displayTitle = item.title.length > 20 ? item.title.substring(0, 18) + '...' : item.title;
          const displayArtist = item.artist?.length > 20 ? item.artist.substring(0, 18) + '...' : item.artist;
          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: theme.text === '#FFFFFF' ? '#181A20' : '#fff' }]}
              onPress={() => navigation.navigate('AlbumDetails', { album: item })}
            >
              <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.cover} />

              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{displayTitle}</Text>
                <TouchableOpacity style={styles.ellipsis}>
                  <Ionicons name="ellipsis-vertical" size={18} color={theme.text} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>{displayArtist} | {item.year}</Text>
              <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>{item.songs} songs</Text>
            </TouchableOpacity>
          );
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
  header: {
    position: "relative",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingTop: 20,
    paddingBottom: 10,
    alignItems: "center",
  },
  count: {
    fontSize: 18,
    fontWeight: "600",
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  sortText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF7A00"
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16
  },
  card: {
    width: CARD_SIZE,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  cover: {
    width: CARD_SIZE - 24,
    height: CARD_SIZE - 24,
    borderRadius: 12,
    marginBottom: 8
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    paddingRight: 20,
  },
  meta: {
    fontSize: 12,
    color: "#777",
    marginTop: 1
  },
  ellipsis: {
    paddingHorizontal: 4,
  },
});
