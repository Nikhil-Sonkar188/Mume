import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Modal,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";

export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: string;
  image: string;
}

export interface MenuModalProps {
  visible: boolean;
  song?: Song;
  onClose: () => void;
  onAddToQueue?: (song: Song) => void;
}

// valid icon names for Ionicons
type IconName = React.ComponentProps<typeof Ionicons>["name"];

const ACTIONS: { icon: IconName; label: string }[] = [
  { icon: "play-skip-forward", label: "Play Next" },
  { icon: "play-outline", label: "Add to Playing Queue" },
  { icon: "add-circle-outline", label: "Add to Playlist" },
  { icon: "albums-outline", label: "Go to Album" },
  { icon: "person-outline", label: "Go to Artist" },
  { icon: "information-circle-outline", label: "Details" },
  { icon: "call-outline", label: "Set as Ringtone" },
  { icon: "ban-outline", label: "Add to Blacklist" },
  { icon: "share-outline", label: "Share" },
  { icon: "trash-outline", label: "Delete from Device" },
];

const MenuModal: React.FC<MenuModalProps> = ({
  visible,
  song,
  onClose,
  onAddToQueue,
}) => {
  const { theme } = useTheme();
  if (!visible) return null;

  const coverUri = song?.image || "https://picsum.photos/200";
  const title = song?.title || "Unknown title";
  const displayArtist = song?.artist && song.artist.length > 20
    ? song.artist.substring(0, 20) + '...'
    : song?.artist || "Unknown artist";
  const meta = song
    ? `${displayArtist} | ${song.duration} mins`
    : "No song selected";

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
        {/* FULL SCREEN ROOT (IMPORTANT) */}
        <View style={styles.modalRoot}>
          {/* BACKDROP */}
          <Pressable style={styles.backdrop} onPress={onClose} />

          {/* BOTTOM SHEET */}
          <View style={[styles.sheet, { backgroundColor: theme.text === '#ffffff' ? '#1F222A' : theme.background }]}>
            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.text === '#ffffff' ? '#1F222A' : theme.background }]}>
              <Image source={{ uri: coverUri }} style={styles.cover} />

              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{title}</Text>
                <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>{meta}</Text>
              </View>

              <Ionicons name="heart-outline" size={30} color={theme.text} />
            </View>

            {/* Action list */}
            {ACTIONS.map((a) => (
              <TouchableOpacity 
                key={a.label} 
                style={[styles.action]} 
                onPress={() => {
                  if (a.label === "Add to Playing Queue" && song && onAddToQueue) {
                    console.log(`[MenuModal] Adding song to queue: ${song.title}`);
                    onAddToQueue(song);
                    onClose();
                  }
                }}
              >
                <Ionicons name={a.icon} size={20} color={theme.text} />
                <Text style={[styles.actionText, { color: theme.text }]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MenuModal;

const styles = StyleSheet.create({
  app: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },


  /* ===== MODAL FIX ===== */
  modalRoot: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)", // 🔥 FIX WHITE BACKGROUND
    justifyContent: "flex-end",
  },

  backdrop: {
    flex: 1,
  },

  sheet: {
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    paddingBottom: 24,
  },

  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#1F222A",
    alignSelf: "center",
    marginVertical: 10,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 30,
    paddingVertical: 5,
  },

  cover: {
    width: 70,
    height: 70,
    borderRadius: 20,
    marginHorizontal: 12,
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
    paddingVertical: 16,
  },

  actionText: {
    fontSize: 15,
    marginLeft: 14,
  },
});