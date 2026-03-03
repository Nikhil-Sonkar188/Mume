import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Modal,
  Pressable,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";

export interface Artist {
  id: string;
  title: string;
  // counts may be undefined until fetched
  albums?: number;
  songs?: number;
  image: string;
}

export interface ArtistMenuProps {
  visible: boolean;
  artist?: Artist;
  onClose: () => void;
}

const ACTIONS = [
  { icon: "play-outline", label: "Play" },
  { icon: "play-skip-forward", label: "Play Next" },
  { icon: "play-outline", label: "Add to Playing Queue" },
  { icon: "add-circle-outline", label: "Add to Playlist" },
  { icon: "share-outline", label: "Share" },
];

const ArtistMenu: React.FC<ArtistMenuProps> = ({ visible, artist, onClose }) => {
  const { theme } = useTheme();
  if (!visible) return null;

  const coverUri = artist?.image || "https://picsum.photos/200";
  const name = artist?.title || "Unknown artist";
  const displayName = name.length > 20 ? name.substring(0, 20) + "..." : name;
  const totalAlbums = artist?.albums ?? 0;
  const totalSongs = artist?.songs ?? 0;
  const meta = artist
    ? `${totalAlbums} Album${totalAlbums !== 1 ? "s" : ""} | ${totalSongs} Songs`
    : "No artist selected";

  return (
    <View style={styles.app}>
      <StatusBar translucent backgroundColor="transparent" />
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={onClose}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={onClose} />

          <View style={[styles.sheet, { backgroundColor: theme.text === '#ffffff' ? '#d632cd' : theme.background }]}>
            <View style={styles.handle} />

            <View style={[styles.header, { backgroundColor: theme.text === '#ffffff' ? '#1F222A' : theme.background }]}>
              <Image source={{ uri: coverUri }} style={styles.cover} />

              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{displayName}</Text>
                <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>{meta}</Text>
              </View>

            </View>

            {ACTIONS.map((a) => (
              <TouchableOpacity key={a.label} style={[styles.action, { backgroundColor: theme.text === '#ffffff' ? '#252B3A' : theme.background }]} onPress={() => { /* TODO: handle action */ }}>
                <Ionicons name={a.icon as any} size={20} color={theme.text} />
                <Text style={[styles.actionText, { color: theme.text }]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ArtistMenu;

const styles = StyleSheet.create({
  app: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalRoot: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  backdrop: { flex: 1 },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.1)",
    alignSelf: "center",
    marginVertical: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  actionText: {
    fontSize: 15,
    marginLeft: 14,
  },
});
