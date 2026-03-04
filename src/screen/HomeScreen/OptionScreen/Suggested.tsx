import React from "react";
import PlayButton from "../../../components/PlayButton" // imported for potential future play icons
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useTheme } from "../../../theme/ThemeContext";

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

const recentlyPlayed: Album[] = [
  {
    id: "1",
    title: "Shaddfffffffffffffffffffffffffffffffffffffffffffes of Love",
    subtitle: "Ania Szarmach",
    image: "https://picsum.photos/300/300?1",
  },
  {
    id: "2",
    title: "Without You",
    subtitle: "The Kid LAROI",
    image: "https://picsum.photos/300/300?2",
  },
  {
    id: "3",
    title: "Save Your Tears",
    subtitle: "The Weeknd",
    image: "https://picsum.photos/300/300?3",
  },
];

const artists: Artist[] = [
  {
    id: "1",
    name: "Shaddfffffffffffffffffffffffffffffffffffffffffffes of Love",
    image: "https://picsum.photos/300/300?4",
  },
  {
    id: "2",
    name: "The Weeknd",
    image: "https://picsum.photos/300/300?5",
  },
  {
    id: "3",
    name: "Acidrap",
    image: "https://picsum.photos/300/300?6",
  },
];

const mostPlayed: Album[] = [
  {
    id: "1",
    title: "Starboy",
    image: "https://picsum.photos/300/300?7",
  },
  {
    id: "2",
    title: "Blinding Lights",
    image: "https://picsum.photos/300/300?8",
  },
  {
    id: "3",
    title: "Shaddfffffffffffffffffffffffffffffffffffffffffffes of Love",
    image: "https://picsum.photos/300/300?9",
  },
];

const SectionHeader = ({ title, theme }: { title: string; theme: any }) => (
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
    <TouchableOpacity>
      <Text style={styles.seeAll}>See All</Text>
    </TouchableOpacity>
  </View>
);

export default function App() {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {/* Recently Played */}
      <SectionHeader title="Recently Played" theme={theme} />
      <FlatList
        data={recentlyPlayed}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.horizontalList}
        renderItem={({ item }) => (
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
        )}
      />

      {/* Artists */}
      <SectionHeader title="Artists" theme={theme} />
      <FlatList
        data={artists}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.horizontalList}
        renderItem={({ item }) => (
          <View style={styles.artistCard}>
            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.artistImage} />
            <Text style={[styles.artistName, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
        )}
      />

      {/* Most Played */}
      <SectionHeader title="Most Played" theme={theme} />
      <FlatList
        data={mostPlayed}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.horizontalList}
        renderItem={({ item }) => (
          <View style={styles.albumCard}>
            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.albumImage} />
            <Text style={[styles.albumTitle, { color: theme.text }]} numberOfLines={1}>
              {item.title}
            </Text>
          </View>
        )}
      />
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
    width: 120,
    marginRight: 16,
    alignItems: "center",
  },
  artistImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 8,
  },
  artistName: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
});