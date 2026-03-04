import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  image: string;
}

interface SearchResultsProps {
  results: Song[];
  isDark: boolean;
  onPlayPress: (song: Song) => void;
  onMenuPress: (song: Song) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isDark,
  onPlayPress,
  onMenuPress,
}) => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 16,
    },
    resultItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#2a2a2a' : '#f0f0f0',
    },
    albumArt: {
      width: 60,
      height: 60,
      borderRadius: 8,
      marginRight: 12,
    },
    songInfo: {
      flex: 1,
    },
    songTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#ffffff' : '#000000',
      marginBottom: 4,
    },
    artistName: {
      fontSize: 14,
      color: isDark ? '#b0b0b0' : '#666666',
    },
    actionsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    playButton: {
      padding: 8,
    },
    menuButton: {
      padding: 8,
    },
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {results.map((song) => (
        <View key={song.id} style={styles.resultItem}>
          <Image source={{ uri: song.image || 'https://via.placeholder.com/100' }} style={styles.albumArt} />
          <View style={styles.songInfo}>
            <Text style={styles.songTitle}>{song.title}</Text>
            <Text style={styles.artistName}>{song.artist}</Text>
          </View>
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => onPlayPress(song)}
            >
              <MaterialIcons name="play-circle-filled" size={32} color="#F4A460" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => onMenuPress(song)}
            >
              <MaterialIcons
                name="more-vert"
                size={24}
                color={isDark ? '#888' : '#999'}
              />
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export default SearchResults;
