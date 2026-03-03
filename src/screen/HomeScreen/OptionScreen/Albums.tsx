import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import SortModal from "../../../Modal_Component/sort";
import { SORT_OPTIONS } from "../../../Constants/filter";
import Separator from "../../../components/seperator";

type Album = {
  id: string;
  title: string;
  artist: string;
  year?: string;
  songs: number;
  image: string;
};

const ALBUMS: Album[] = [
  { id: "1", title: "Dawfvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvn FM", artist: "The Weeknd", year: "2022", songs: 16, image: "https://picsum.photos/300?1" },
  { id: "2", title: "Sweetfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbener", artist: "Ariafbgggggggggggggggggggggggggggggggggggggggggggggggna Grande", year: "2021", songs: 16, image: "https://picsum.photos/300?2" },
  { id: "3", title: "First Impact", artist: "Treasure", year: "2021", songs: 14, image: "https://picsum.photos/300?3" },
  { id: "4", title: "Pain (Official)", artist: "Ryan Jones", year: "2021", songs: 18, image: "https://picsum.photos/300?4" },
  { id: "5", title: "Midnight", artist: "Some Artist", year: "2020", songs: 12, image: "https://picsum.photos/300?5" },
  { id: "6", title: "Echoes", artist: "Another Artist", year: "2019", songs: 11, image: "https://picsum.photos/300?6" },
];

const { width } = Dimensions.get("window");
const CARD_PADDING = 10;
const CARD_SIZE = (width - CARD_PADDING * 3) / 2; // two columns

export default function AlbumsScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [sortVisible, setSortVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState(SORT_OPTIONS[0]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.count, { color: theme.text }]}>68 albums</Text>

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
        data={ALBUMS}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: CARD_PADDING }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const displayTitle = item.title.length > 20 ? item.title.substring(0, 18) + '...' : item.title;
          const displayArtist = item.artist.length > 20 ? item.artist.substring(0, 18) + '...' : item.artist;
          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: theme.text === '#FFFFFF' ? '#181A20' : '#fff' }]}
              onPress={() => navigation.navigate('AlbumDetails', { album: item })}
            >
              <Image source={{ uri: item.image }} style={styles.cover} />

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
