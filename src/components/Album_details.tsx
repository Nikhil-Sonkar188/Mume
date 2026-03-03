import React, { useState } from "react";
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
import PlayButton from "./PlayButton";
import Separator from "./seperator";
import { useTheme } from "../theme/ThemeContext";
type Song = {
  id: string;
  title: string;
  artist: string;
  duration: string;
  image: string;
};

const AlbumDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { album } = route.params;
  const { theme, isDark } = useTheme();

  const [songs] = useState<Song[]>([
    { id: "1", title: "Take My Breath", artist: "The Weeknd", duration: "3:44", image: "https://picsum.photos/100?1" },
    { id: "2", title: "A Tale by Quincy", artist: "The Weeknd", duration: "4:12", image: "https://picsum.photos/100?2" },
    { id: "3", title: "Out of Time", artist: "The Weekend", duration: "3:34", image: "https://picsum.photos/100?3" },
    { id: "4", title: "Sacrifice", artist: "The Weeknd", duration: "3:55", image: "https://picsum.photos/100?4" },
    { id: "5", title: "Reminder", artist: "The Weeknd", duration: "3:12", image: "https://picsum.photos/100?5" },
    { id: "6", title: "Moth to a Flame", artist: "The Weeknd", duration: "4:02", image: "https://picsum.photos/100?6" },
  ]);

  const totalDuration = "01:20:38 mins";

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
            source={{ uri: album.image }}
            style={styles.cover}
          />
        </View>

        {/* Album Info */}
        <View style={styles.infoContainer}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{album.title}</Text>
          <Text style={[styles.meta, { color: theme.text }]}>
            1 Album    |    {songs.length} Songs    |    {totalDuration}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity style={styles.shuffleBtn}>
            <Ionicons name="shuffle" size={18} color="#fff" />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.playBtn, { backgroundColor: isDark ? '#35383F' : '#FFF3E8' }]}>
            <PlayButton size={18} />
            <Text style={styles.playText}>Play</Text>
          </TouchableOpacity>
        </View>
        <Separator />
        {/* Songs Section */}
        <View style={styles.songsSection}>
          <View style={styles.songsHeader}>
            <Text style={[styles.songsTitle, { color: theme.text }]}>Songs</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={songs}
            scrollEnabled={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[styles.songItem, { backgroundColor: isDark ? '#181A20' : theme.background }]}>
                <Image source={{ uri: item.image }} style={styles.songCover} />
                <View style={styles.songInfo}>
                  <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                  <Text style={[styles.songArtist, { color: theme.text }]} numberOfLines={1}>{item.artist}</Text>
                </View>
                <View style={styles.songActions}>
                  <TouchableOpacity style={styles.playIconBtn}>
                    <PlayButton size={25} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuIconBtn}>
                    <Ionicons name="ellipsis-vertical" size={20} color={theme.text} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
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
    gap: 8,
  },
  playIconBtn: {
    padding: 4,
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
});

export default AlbumDetailsScreen;
