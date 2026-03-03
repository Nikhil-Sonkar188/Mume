import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface SearchNotFoundProps {
  isDark: boolean;
  query: string;
}

const SearchNotFound: React.FC<SearchNotFoundProps> = ({ isDark, query }) => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    iconContainer: {
      marginBottom: 24,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: isDark ? '#ffffff' : '#000000',
      marginBottom: 12,
      textAlign: 'center',
    },
    message: {
      fontSize: 16,
      color: isDark ? '#b0b0b0' : '#666666',
      textAlign: 'center',
      lineHeight: 24,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="emoticon-sad"
          size={80}
          color="#F4A460"
        />
      </View>
      <Text style={styles.title}>Not Found</Text>
      <Text style={styles.message}>
        Sorry, the keyword "{query}" cannot be found, please check again or search with another keyword.
      </Text>
    </View>
  );
};

export default SearchNotFound;
