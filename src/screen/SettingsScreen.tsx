import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useNavigation } from '@react-navigation/native';
import { setSong, setIsPlaying } from '../store/playerSlice';
import { removeDownloadedSong } from '../store/downloadsSlice';
import DownloadManager from '../utils/downloadManager';

export default function SettingsScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const downloads = useAppSelector((state: any) => {
    const downloadSongs = state.downloads?.songs;
    return Array.isArray(downloadSongs) ? downloadSongs : [];
  });

  const handlePlayDownloadedSong = (song: any) => {
    dispatch(setSong({
      id: song.id,
      title: song.title,
      artist: song.artist,
      image: song.image,
      duration: song.duration,
      downloadUrl: song.downloadUrl || [],
    } as any));
    dispatch(setIsPlaying(true));
    navigation.navigate('Player', {
      song: {
        id: song.id,
        title: song.title,
        artist: song.artist,
        image: song.image,
        duration: song.duration,
        downloadUrl: song.downloadUrl || [],
      }
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.settingsHeader}>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      </View>

      <View style={[styles.settingItem, { borderBottomColor: theme.text }]}>
        <View style={styles.settingContent}>
          <Text style={[styles.settingLabel, { color: theme.text }]}>Theme</Text>
          <Text style={[styles.settingDescription, { color: theme.text }]}>
            {isDark ? 'Dark Mode' : 'Light Mode'}
          </Text>
        </View>
        <TouchableOpacity 
          onPress={toggleTheme}
          style={[styles.toggleSwitch, { backgroundColor: isDark ? '#FF7A00' : '#ddd' }]}
        >
          <View style={[styles.toggleCircle, { transform: [{ translateX: isDark ? 20 : 0 }] }]} />
        </TouchableOpacity>
      </View>

      {/* Downloads Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Downloaded Songs ({downloads.length})
        </Text>
        
        {downloads.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.text }]}>No downloaded songs yet</Text>
        ) : (
             <FlatList
            data={downloads}
            scrollEnabled={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View
                style={[styles.downloadedSongItem, { backgroundColor: isDark ? '#181A20' : '#f5f5f5' }]}
              >
                <Image 
                  source={{ uri: item.image || 'https://via.placeholder.com/50' }} 
                  style={styles.songImage}
                />
                <View style={styles.songInfo}>
                  <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={[styles.songArtist, { color: theme.text }]} numberOfLines={1}>
                    {item.artist}
                  </Text>
                  
                  {/* Download Status */}
                  {item.status === 'downloading' ? (
                    <View style={styles.progressContainer}>
                      <Text style={[styles.progressText, { color: '#FF7A00' }]}>
                        Downloading: {item.progress}%
                      </Text>
                      <View style={styles.progressBar}>
                        <View 
                          style={[
                            styles.progressFill, 
                            { width: `${item.progress}%`, backgroundColor: '#FF7A00' }
                          ]} 
                        />
                      </View>
                    </View>
                  ) : item.status === 'completed' ? (
                    <Text style={[styles.completedText, { color: '#4CAF50' }]}>
                      ✓ Downloaded
                    </Text>
                  ) : item.status === 'failed' ? (
                    <Text style={[styles.failedText, { color: '#FF6B6B' }]}>
                      {item.error || 'Download failed'}
                    </Text>
                  ) : null}
                </View>

                {/* Action Buttons */}
                {item.status === 'completed' && (
                  <TouchableOpacity
                    onPress={() => handlePlayDownloadedSong(item)}
                  >
                    <Ionicons name="play-circle" size={24} color="#FF7A00" />
                  </TouchableOpacity>
                )}
                
                {item.status === 'downloading' && (
                  <ActivityIndicator size="small" color="#FF7A00" />
                )}

                {/* Delete Button (if completed) */}
                {item.status === 'completed' && (
                  <TouchableOpacity
                    onPress={async () => {
                      try {
                        if (item.filePath) {
                          const downloadManager = DownloadManager.getInstance();
                          await downloadManager.deleteDownload(item.filePath);
                        }
                        dispatch(removeDownloadedSong(item.id));
                      } catch (error) {
                        console.error('Error deleting download:', error);
                      }
                    }}
                    style={{ marginLeft: 8 }}
                  >
                    <Ionicons name="trash" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                )}
              </View>
            )}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  settingsHeader: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    opacity: 0.7,
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
  },
  section: {
    marginTop: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    paddingVertical: 20,
  },
  downloadedSongItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderRadius: 8,
  },
  songImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  songArtist: {
    fontSize: 12,
    opacity: 0.7,
  },
  progressContainer: {
    marginTop: 6,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 122, 0, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  completedText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  failedText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
  },
});
