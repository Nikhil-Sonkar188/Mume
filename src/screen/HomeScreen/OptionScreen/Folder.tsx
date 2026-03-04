import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import PlayButton from '../../../components/PlayButton' // ready for use when needed
import { useTheme } from '../../../theme/ThemeContext';

const Folder = () => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
  });

  return (
    <View style={styles.container}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.text, fontSize: 20 }}>Folders</Text>
      </View>

    </View>
  )
}

export default Folder