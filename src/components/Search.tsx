import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Entypo from '@expo/vector-icons/Entypo';
import SearchResults from './SearchResults';
import SearchNotFound from './SearchNotFound';
import { useTheme } from '../theme/ThemeContext';

// redux
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  loadRecentSearches,
  saveRecentSearches,
  addRecent,
  clearRecent,
  removeRecent,
  setResults,
} from '../store/searchSlice';
import { setSong } from '../store/playerSlice';

// Mock data for demonstration
const MOCK_SONGS = [
  {
    id: '1',
    title: 'Firework',
    artist: 'Katy Perry',
    album: 'Teenage Dream',
    image: 'https://via.placeholder.com/60?text=Firework',
  },
  {
    id: '2',
    title: 'Firework - Acoustic',
    artist: 'The Mayries',
    album: 'Covers',
    image: 'https://via.placeholder.com/60?text=Acoustic',
  },
  {
    id: '3',
    title: 'Last Friday Night',
    artist: 'Katy Perry',
    album: 'Teenage Dream',
    image: 'https://via.placeholder.com/60?text=Friday',
  },
  {
    id: '4',
    title: 'Firework Cover',
    artist: 'The Sappear',
    album: 'Covers',
    image: 'https://via.placeholder.com/60?text=Cover',
  },
  {
    id: '5',
    title: 'Teenage Dream',
    artist: 'Katy Perry',
    album: 'Teenage Dream',
    image: 'https://via.placeholder.com/60?text=Dream',
  },
  {
    id: '6',
    title: 'Roar',
    artist: 'Katy Perry',
    album: 'Prism',
    image: 'https://via.placeholder.com/60?text=Roar',
  },
  {
    id: '7',
    title: 'Fireworks',
    artist: 'Sleep on it',
    album: 'Sleep on it',
    image: 'https://via.placeholder.com/60?text=Fireworks',
  },
];
interface SearchProps {
  theme?: 'light' | 'dark';
}

const Search: React.FC<SearchProps> = ({ theme = 'light' }) => {
  const navigation = useNavigation<any>();
  const { theme: currentTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState('');

  const dispatch = useAppDispatch();
  const recentSearches = useAppSelector((state: any) => state.search.recent);
  const searchResults = useAppSelector((state: any) => state.search.results);

  const isDark = currentTheme.text === '#FFFFFF';

  // load and persist recent searches via redux
  useEffect(() => {
    dispatch(loadRecentSearches());
  }, [dispatch]);

  useEffect(() => {
    dispatch(saveRecentSearches(recentSearches));
  }, [recentSearches, dispatch]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#1F222A' : '#ffffff',
      paddingTop: 16,
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 24,
      gap: 12,
    },
    backButton: {
      padding: 8,
    },
    searchInputContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 24,
      borderWidth: 2,
      borderColor: '#F4A460',
      paddingHorizontal: 12,
      backgroundColor: isDark ? '#252B3A' : '#F5F5F6',
    },
    searchInput: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 8,
      color: isDark ? '#ffffff' : '#000000',
      fontSize: 14,
    },
    recentSearchesSection: {
      paddingHorizontal: 16,
    },
    recentSearchesHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: isDark ? '#ffffff' : '#000000',
    },
    clearAllButton: {
      padding: 8,
    },
    clearAllText: {
      color: '#F4A460',
      fontSize: 14,
      fontWeight: '600',
    },
    recentSearchItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#2a2a2a' : '#f0f0f0',
    },
    searchItemText: {
      fontSize: 16,
      color: isDark ? '#e0e0e0' : '#333333',
    },
    removeButton: {
      padding: 8,
    },
  });

  const handleClearAll = () => {
    dispatch(clearRecent());
  };

  const handleRemoveSearch = (index: number) => {
    dispatch(removeRecent(index));
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      
      // Search through mock data
      const results = MOCK_SONGS.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query) ||
          song.album.toLowerCase().includes(query)
      );

      dispatch(setResults(results));
      setLastSearchQuery(searchQuery);
      setIsSearching(true);

      // Add to recent searches
      if (!recentSearches.includes(searchQuery)) {
        dispatch(addRecent(searchQuery));
      }

      setSearchQuery('');
    }
  };

  const handlePlayPress = (song: any) => {
    dispatch(setResults([])); // clear results if needed
    dispatch(setSong(song));
    navigation.navigate('Player' as any, { song });
  };

  const handleMenuPress = (song: any) => {
    console.log('Menu pressed for:', song.title);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Back Button and Search Input */}
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <Ionicons name="chevron-back" size={24} color={isDark ? '#ffffff' : '#000000'} />
        </TouchableOpacity>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={18} color={isDark ? '#888' : '#999'} />
          <TextInput
            style={styles.searchInput}
            placeholder="Enter song, artist, or album"
            placeholderTextColor={isDark ? '#666' : '#999'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Entypo name="cross" size={20} color={isDark ? '#888' : '#999'} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Conditional Rendering based on search state */}
      {isSearching ? (
        searchResults.length > 0 ? (
          <SearchResults
            results={searchResults}
            isDark={isDark}
            onPlayPress={handlePlayPress}
            onMenuPress={handleMenuPress}
          />
        ) : (
          <SearchNotFound isDark={isDark} query={lastSearchQuery} />
        )
      ) : (
        // Recent Searches Section - shown when not searching
        <View style={styles.recentSearchesSection}>
          <View style={styles.recentSearchesHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            {recentSearches.length > 0 && (
              <TouchableOpacity style={styles.clearAllButton} onPress={handleClearAll}>
                <Text style={styles.clearAllText}>Clear All</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Recent Searches List */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {recentSearches.map((search: string, index: number) => (
              <View key={index} style={styles.recentSearchItem}>
                <Text style={styles.searchItemText}>{search}</Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemoveSearch(index)}
                >
                  <Ionicons name="close" size={20} color={isDark ? '#888' : '#999'} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Search;
