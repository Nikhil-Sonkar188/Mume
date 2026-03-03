import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Suggested from './OptionScreen/Suggested'
import Folder from './OptionScreen/Folder'
import Albums from './OptionScreen/Albums'
import Artists from './OptionScreen/Artists'
import Songs from './OptionScreen/Songs'

const Home = () => {
  const [activeTab, setActiveTab] = useState<'Suggested' | 'Songs' | 'Artists' | 'Albums' | 'Folder'>('Suggested')

  const renderContent = () => {
    switch (activeTab) {
      case 'Suggested':
        return <Suggested />
      case 'Songs':
        return <Songs />
      case 'Artists':
        return <Artists />
      case 'Albums':
        return <Albums />
      case 'Folder':
        return <Folder />
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {['Suggested', 'Songs', 'Artists', 'Albums', 'Folder'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabButton,
              activeTab === tab && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab(tab as any)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? '#FF8216' : '#C1C1C1' },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.content}>
        {renderContent()}
      </View>
    </View>
  )
}

export default Home

const styles = StyleSheet.create({
  container: {
    flex:1,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF8216',
  },
  content: {
    flex: 1,
  },
  contentText: {
    fontSize: 16,
  },
})