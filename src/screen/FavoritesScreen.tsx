import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { removeFavorite } from '../store/favoritesSlice';

export default function FavoritesScreen() {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const favorites = useAppSelector(state => {
    const fav = state.favorites?.songs;
    return Array.isArray(fav) ? fav : [];
  });

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderBottomWidth: 1,
      borderColor: theme.text + '33',
    },
    image: {
      width: 50,
      height: 50,
      borderRadius: 4,
      marginRight: 12,
    },
    title: { color: theme.text, fontSize: 16 },
    remove: { marginLeft: 'auto', padding: 8 },
  });

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.image} />
      <Text style={styles.title}>{item.title}</Text>
      <TouchableOpacity style={styles.remove} onPress={() => dispatch(removeFavorite(item.id))}>
        <Text style={{ color: theme.text }}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.text, fontSize: 20 }}>No favorites yet</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={item => item.id}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}
