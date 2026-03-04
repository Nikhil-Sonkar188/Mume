import React from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    Text,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Entypo, MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { selectCurrentSong, selectIsPlaying } from '../store/selectors';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { usePersistentAudioControl } from '../store/hooks/usePersistentAudioControl';
import { resetPlayback } from '../store/playerSlice';
import { getBestImageUrl } from '../utils/audioHelper';

interface MiniPlayerProps {
    onPress?: () => void;
}

/**
 * Mini player component that shows currently playing song
 * Displayed above bottom tabs for continuous playback indication
 * Synced with Full Player via Redux state
 * Uses persistent audio control to work even when Full Player is unmounted
 */
export const MiniPlayer: React.FC<MiniPlayerProps> = ({ onPress }) => {
    const { theme } = useTheme();
    const dispatch = useAppDispatch();
    const currentSong = useAppSelector(selectCurrentSong);
    const isPlaying = useAppSelector(selectIsPlaying);
    const { togglePlayPersistent } = usePersistentAudioControl();
    const isLoadingAudio = useAppSelector((state) => state.player.isLoadingAudio);
    const currentAudioUrl = useAppSelector((state) => state.player.currentAudioUrl);

    // Show mini player only if song has been actually played (has audio URL loaded)
    // Show it whether currently playing or paused, but not if just selected
    if (!currentSong || !currentAudioUrl || isLoadingAudio) {
        return null;
    }

    const imageUrl = currentSong && typeof currentSong.image === 'string'
        ? currentSong.image
        : getBestImageUrl(currentSong) || 'https://via.placeholder.com/60';

    const songTitle = currentSong.title || currentSong.name || 'Unknown Song';
    const artistName = currentSong.artist || currentSong.primaryArtists || 'Unknown Artist';

    const handleSkip = () => {
        console.log('[MiniPlayer] Skip button pressed');
        dispatch(resetPlayback());
        console.log('[MiniPlayer] Playback state reset, ready for next song');
    };

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: theme.background,
                },
            ]}
        >
            <TouchableOpacity
                style={styles.content}
                onPress={onPress}
                activeOpacity={0.7}
            >
                <Image
                    source={{ uri: imageUrl }}
                    style={styles.thumbnail}
                />
                <View style={styles.textContainer}>

                    <Text style={[styles.artist, { color: theme.text }]} numberOfLines={1}>
                        {songTitle} - {artistName}
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.playButton}
                onPress={togglePlayPersistent}
                disabled={isLoadingAudio}
            >
                {isLoadingAudio ? (
                    <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                    <MaterialIcons
                        name={isPlaying ? 'pause' : 'play-arrow'}
                        size={28}
                        color={theme.primary}
                    />
                )}
            </TouchableOpacity>
            <TouchableOpacity 
                style={styles.nextButton}
                onPress={handleSkip}
            >
                <Entypo name="controller-next" size={28} color={theme.primary} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,

    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    thumbnail: {
        width: 50,
        height: 50,
        borderRadius: 4,
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    artist: {
        fontSize: 15,
        opacity: 0.7,
    },
    playButton: {
        padding: 8,
        marginLeft: 8,
    },
    nextButton: {
        padding: 8,
        marginRight: 8,
    },
});
