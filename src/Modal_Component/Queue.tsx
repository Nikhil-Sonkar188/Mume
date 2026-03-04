import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Modal,
    ScrollView,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface Song {
    id: string;
    title: string;
    artist: string;
    image: string;
    duration: number;
    downloadUrl?: any[];
}

interface QueueProps {
    visible: boolean;
    onClose: () => void;
    currentSong: Song | null;
    upcomingSongs?: Song[];
    onPlay?: (song: Song) => void;
    onRemoveFromQueue?: (index: number) => void;
}

const Queue: React.FC<QueueProps> = ({
    visible,
    onClose,
    currentSong,
    upcomingSongs = [],
    onPlay,
    onRemoveFromQueue,
}) => {
    const { theme } = useTheme();

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.queueModalOverlay}>
                {/* Backdrop */}
                <TouchableOpacity
                    style={styles.queueModalBackdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />

                {/* Modal Content */}
                <View style={[styles.queueModalContent, { backgroundColor: theme.background }]}>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 30 }}
                    >
                        {/* Header */}
                        <View style={styles.queueHeader}>
                            <TouchableOpacity onPress={onClose}>
                                <Feather name="chevron-down" size={28} color={theme.text} />
                            </TouchableOpacity>
                            <Text style={[styles.queueTitle, { color: theme.text }]}>
                                Queue
                            </Text>
                            <View style={{ width: 28 }} />
                        </View>

                        {/* Now Playing */}
                        {currentSong && (
                            <View
                                style={[
                                    styles.nowPlayingSection,
                                    { borderBottomColor: theme.primary },
                                ]}
                            >
                                <Text
                                    style={[styles.sectionLabel, { color: theme.text }]}
                                >
                                    Now Playing
                                </Text>

                                <View
                                    style={[
                                        styles.queueSongItem,
                                        { borderColor: theme.primary },
                                    ]}
                                >
                                    <Image
                                        source={{
                                            uri:
                                                typeof currentSong.image === 'string'
                                                    ? currentSong.image
                                                    : 'https://via.placeholder.com/50',
                                        }}
                                        style={styles.queueSongImage}
                                    />

                                    <View style={styles.queueSongInfo}>
                                        <Text
                                            style={[
                                                styles.queueSongTitle,
                                                { color: theme.text },
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {currentSong.title || 'Unknown Song'}
                                        </Text>
                                        <Text
                                            style={[
                                                styles.queueSongArtist,
                                                { color: theme.text },
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {currentSong.artist || 'Unknown Artist'}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => onPlay?.(currentSong)}
                                    >
                                        <Ionicons
                                            name="play-circle"
                                            size={28}
                                            color={theme.primary}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        {/* Coming Up */}
                        <Text
                            style={[styles.sectionLabel, { color: theme.text }]}
                        >
                            Coming Up
                        </Text>

                        {upcomingSongs.length > 0 ? (
                            upcomingSongs.map((song, index) => (
                                <TouchableOpacity
                                    key={`${song.id}-${index}`}
                                    style={[styles.queueSongItem, { marginBottom: 8 }]}
                                    activeOpacity={0.7}
                                    onPress={() => onPlay?.(song)}
                                >
                                    <Image
                                        source={{
                                            uri:
                                                typeof song.image === 'string'
                                                    ? song.image
                                                    : 'https://via.placeholder.com/50',
                                        }}
                                        style={styles.queueSongImage}
                                    />

                                    <View style={styles.queueSongInfo}>
                                        <Text
                                            style={[
                                                styles.queueSongTitle,
                                                { color: theme.text },
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {song.title}
                                        </Text>
                                        <Text
                                            style={[
                                                styles.queueSongArtist,
                                                { color: theme.text },
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {song.artist}
                                        </Text>
                                    </View>

                                    {onRemoveFromQueue && (
                                        <TouchableOpacity
                                            onPress={() =>
                                                onRemoveFromQueue(index)
                                            }
                                        >
                                            <Ionicons
                                                name="close-circle"
                                                size={20}
                                                color={theme.text}
                                                style={{ opacity: 0.6 }}
                                            />
                                        </TouchableOpacity>
                                    )}
                                </TouchableOpacity>
                            ))
                        ) : (
                            <View style={styles.emptyQueueContainer}>
                                <Ionicons
                                    name="musical-notes"
                                    size={48}
                                    color={theme.text}
                                    style={{ opacity: 0.3 }}
                                />
                                <Text
                                    style={[
                                        styles.emptyQueueText,
                                        { color: theme.text },
                                    ]}
                                >
                                    No more songs in queue
                                </Text>
                                <Text
                                    style={[
                                        styles.emptyQueueSubtext,
                                        { color: theme.text },
                                    ]}
                                >
                                    Add songs to continue playback
                                </Text>
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    queueModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    queueModalBackdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    queueModalContent: {
        maxHeight: '75%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    queueHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    queueTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    nowPlayingSection: {
        marginBottom: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        opacity: 0.7,
    },
    queueSongItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    queueSongImage: {
        width: 50,
        height: 50,
        borderRadius: 4,
        marginRight: 12,
    },
    queueSongInfo: {
        flex: 1,
    },
    queueSongTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    queueSongArtist: {
        fontSize: 12,
        opacity: 0.6,
    },
    emptyQueueContainer: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyQueueText: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 16,
    },
    emptyQueueSubtext: {
        fontSize: 12,
        marginTop: 8,
        opacity: 0.6,
        textAlign: 'center',
    },
});

export default Queue;