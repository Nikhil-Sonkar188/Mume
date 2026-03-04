import React, { useEffect, useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    PanResponder,
    Modal,
    FlatList,
    ActivityIndicator,
    Linking,
} from "react-native";
import Sound from 'react-native-sound';
import { Entypo, FontAwesome5, FontAwesome6, Fontisto, Ionicons, MaterialIcons, SimpleLineIcons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Feather from '@expo/vector-icons/Feather';
import Separator from "./seperator";
import PlayButton from "./PlayButton";
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useTheme } from '../theme/ThemeContext';
import type { RootState } from '../store';
import { setSong, togglePlay, setTime, seek, toggleFavorite, setActiveAudioUrl, setCurrentQuality, setAvailableQualities } from '../store/playerSlice';

import { selectAudioUrlByNetwork, getAvailableQualities, getBestAudioUrl } from '../utils/audioHelper';
import { addFavorite, removeFavorite } from '../store/favoritesSlice';
const { width } = Dimensions.get("window");

interface Song {
    id: string;
    title: string;
    artist: string;
    image: string;
    duration: number;
}

interface PlayerProps {
    song?: Song;
}

const Player: React.FC<PlayerProps> = ({
    song: songProp,
}) => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { theme } = useTheme();

    // Get song from props or navigation params
    const song = songProp || route.params?.song;
    const dispatch = useAppDispatch();
    const {
        currentSong,
        isPlaying,
        isFavorite,
        currentTime,
        currentQuality,
        availableQualities,
        currentAudioUrl,
    } = useAppSelector((state: any) => state.player);

    console.log('[Player] Current state - Song:', currentSong?.id, 'URL:', currentAudioUrl ? 'SET' : 'NULL', 'Playing:', isPlaying);

    // if we got a song via props/route and it's different, set it
    useEffect(() => {
        if (song && song.id !== currentSong?.id) {
            console.log('[Player] Setting song:', song.id, song.title);
            console.log('[Player] Song has downloadUrl?', !!song.downloadUrl);
            dispatch(setSong(song));
        }
    }, [song, currentSong, dispatch]);

    // fallback default if still missing
    const default_song: Song = {
        id: 'unknown',
        title: 'Unknown Song',
        artist: 'Unknown Artist',
        image: 'https://via.placeholder.com/300',
        duration: 0,
    };
    const activeSong = currentSong || default_song;
    
    console.log('[Player] Active song:', activeSong.id, activeSong.title);
    console.log('[Player] Active song downloadUrl:', activeSong.downloadUrl ? 'EXISTS' : 'MISSING', 
                'Type:', typeof activeSong.downloadUrl,
                'Is array?', Array.isArray(activeSong.downloadUrl),
                'Length:', Array.isArray(activeSong.downloadUrl) ? activeSong.downloadUrl.length : 'N/A');

    // Ensure image is a valid string URL
    const imageUrl = activeSong && typeof activeSong.image === 'string' ? activeSong.image : "https://via.placeholder.com/300";

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    // Handle seek on progress bar press
    const handleSeek = (event: any) => {
        const { locationX } = event.nativeEvent;
        const progressBarWidth = width - 32; // Account for horizontal padding
        const percentage = Math.max(0, Math.min(100, (locationX / progressBarWidth) * 100));
        const newTime = (percentage / 100) * activeSong.duration;
        dispatch(setTime(Math.floor(newTime)));
    };

    const [isSelectingQuality, setIsSelectingQuality] = useState(false);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [soundLoaded, setSoundLoaded] = useState(false);
    
    // Use ref to store Sound instance
    const soundRef = useRef<any>(null);
    const progressIntervalRef = useRef<any>(null);
    
    // Load audio when URL changes
    useEffect(() => {
        if (!currentAudioUrl) {
            console.log('[AudioEffect] No audio URL provided');
            setSoundLoaded(false);
            return;
        }
        
        console.log('[AudioEffect] Loading audio URL:', currentAudioUrl);
        console.log('[AudioEffect] URL type:', typeof currentAudioUrl);
        console.log('[AudioEffect] URL length:', currentAudioUrl.length);
        setSoundLoaded(false);
        
        // Clean up previous sound if exists
        if (soundRef.current) {
            try {
                soundRef.current.stop(() => {
                    soundRef.current?.release();
                    soundRef.current = null;
                });
            } catch (e) {
                console.warn('[AudioEffect] Error stopping previous sound:', e);
                soundRef.current = null;
            }
        }
        
        // Create new sound with proper error handling
        const newSound = new Sound(
            currentAudioUrl,
            '',
            (error: any) => {
                if (error) {
                    console.error('[AudioEffect] Failed to load sound');
                    console.error('[AudioEffect] Error:', JSON.stringify(error));
                    setSoundLoaded(false);
                    return;
                }
                console.log('[AudioEffect] Sound loaded successfully');
                try {
                    const dur = newSound.getDuration();
                    console.log('[AudioEffect] Duration:', dur);
                    const channels = newSound.getNumberOfChannels?.();
                    console.log('[AudioEffect] Channels:', channels);
                    setDuration(dur);
                    setProgress(0);
                    setSoundLoaded(true);
                } catch (e) {
                    console.error('[AudioEffect] Error getting audio info:', e);
                    setSoundLoaded(true);
                }
            }
        );
        
        soundRef.current = newSound;
    }, [currentAudioUrl]);
    
    // Update progress and sync with Redux
    useEffect(() => {
        if (!soundRef.current) return;
        
        const updateProgress = () => {
            if (soundRef.current && isPlaying) {
                soundRef.current.getCurrentTime((currentTime: number) => {
                    setProgress(currentTime);
                    dispatch(setTime(Math.floor(currentTime)));
                });
            }
        };
        
        if (isPlaying) {
            progressIntervalRef.current = setInterval(updateProgress, 500);
        }
        
        return () => {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
        };
    }, [isPlaying, dispatch]);
    
    // Calculate progress percentage
    const progressPercentage = duration > 0 ? (progress / duration) * 100 : 0;

    const handlePlayPress = async () => {
        console.log('[Player] Play pressed - Song loaded:', !!activeSong, 'Sound ready:', !!soundRef.current);
        console.log('[Player] Current audio URL:', currentAudioUrl ? currentAudioUrl.substring(0, 100) + '...' : 'NULL');
        
        if (activeSong && !soundRef.current && !isLoadingAudio) {
            // Audio not loaded yet, load it first with automatic quality selection
            console.log('[Player] Loading audio for song:', activeSong.id, activeSong.title);
            setIsLoadingAudio(true);
            try {
                console.log('[Player] Getting available qualities...');
                // Set available qualities
                const available = getAvailableQualities(activeSong);
                console.log('[Player] Available qualities:', available);
                dispatch(setAvailableQualities(available));

                console.log('[Player] Measuring network speed and selecting quality...');
                // Automatically select quality based on network speed
                const result = await selectAudioUrlByNetwork(activeSong);
                console.log('[Player] Auto-selected quality:', result.quality, 'at', result.speed, 'kbps');
                
                if (result.url) {
                    console.log('[Player] Selected URL:', result.url.substring(0, 50) + '...');
                    console.log('[Player] Setting audio URL:', result.url.substring(0, 50) + '...');
                    dispatch(setActiveAudioUrl(result.url));
                    dispatch(setCurrentQuality(result.quality));
                    
                    // Wait a bit for audio to load, then play
                    console.log('[Player] Waiting 500ms for audio load...');
                    setTimeout(() => {
                        console.log('[Player] Dispatching togglePlay');
                        dispatch(togglePlay());
                    }, 500);
                } else {
                    console.error('[Player] No audio URL found from selectAudioUrlByNetwork');
                }
            } catch (e) {
                console.error('[Player] Error during quality selection:', e);
                // Fallback to best URL if network speed measurement fails
                try {
                    console.log('[Player] Falling back to highest available quality...');
                    const fallbackUrl = getBestAudioUrl(activeSong);
                    if (fallbackUrl) {
                        dispatch(setActiveAudioUrl(fallbackUrl));
                        dispatch(setCurrentQuality('high'));
                        setTimeout(() => {
                            dispatch(togglePlay());
                        }, 500);
                    }
                } catch (fallbackError) {
                    console.error('[Player] Fallback also failed:', fallbackError);
                }
            } finally {
                setIsLoadingAudio(false);
            }
        } else if (soundRef.current) {
            // Audio already loaded, just toggle play/pause
            console.log('[Player] Audio already loaded, toggling play/pause');
            dispatch(togglePlay());
        }
    };


    // Sync play/pause state with sound
    useEffect(() => {
        console.log('[PlayPauseEffect] isPlaying:', isPlaying, 'Sound ready:', !!soundRef.current, 'Loaded:', soundLoaded);
        
        if (!soundRef.current) {
            console.log('[Audio] Sound object not created yet');
            return;
        }
        
        if (!soundLoaded) {
            console.log('[Audio] Sound not fully loaded yet, waiting...');
            return;
        }
        
        try {
            if (isPlaying) {
                console.log('[Audio] Starting playback from progress:', progress);
                console.log('[Audio] Sound object exists:', !!soundRef.current);
                
                // The callback in react-native-sound returns true when playback finishes
                soundRef.current.play((success: boolean) => {
                    if (success) {
                        console.log('[Audio] Playback finished successfully');
                    } else {
                        console.error('[Audio] Playback failed or stopped');
                        // Log available methods to help debug
                        try {
                            const methods = Object.getOwnPropertyNames(soundRef.current || {}).filter(k => typeof (soundRef.current as any)[k] === 'function');
                            console.log('[Audio] Available methods:', methods.join(', '));
                        } catch (e) {
                            console.log('[Audio] Could not list methods');
                        }
                    }
                });
                
                console.log('[Audio] Play method called');
            } else {
                console.log('[Audio] Pausing playback');
                if (soundRef.current && typeof soundRef.current.pause === 'function') {
                    soundRef.current.pause();
                }
            }
        } catch (err) {
            console.error('[Audio] Error with playback:', err);
        }
    }, [isPlaying, soundLoaded]);

    // Handle seeking when time is manually changed
    useEffect(() => {
        if (soundRef.current && currentTime !== Math.floor(progress)) {
            console.log('[SeekEffect] Seeking to:', currentTime, 'seconds');
            try {
                soundRef.current.setCurrentTime(currentTime);
                setProgress(currentTime);
            } catch (err) {
                console.error('[SeekEffect] Error seeking:', err);
            }
        }
    }, [currentTime]);

    // Cleanup on unmount
    useEffect(() => {
        console.log('[Cleanup] Component unmounting...');
        return () => {
            console.log('[Cleanup] Releasing resources');
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
            if (soundRef.current) {
                soundRef.current.stop(() => {
                    soundRef.current?.release();
                });
            }
        };
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Feather name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                    dispatch(toggleFavorite());
                    if (!isFavorite && activeSong) {
                      dispatch(addFavorite(activeSong));
                    } else if (isFavorite && activeSong) {
                      dispatch(removeFavorite(activeSong.id));
                    }
                  }}>
                    <AntDesign name="ellipsis" size={12} color={theme.text} style={{ borderWidth: 1, borderColor: theme.text, borderRadius: 24, padding: 5, }} />
                </TouchableOpacity>
            </View>

            {/* Album Cover */}
            <View style={styles.coverContainer}>
                <Image source={{ uri: imageUrl }} style={styles.cover} />
            </View>

            {/* Song Info */}
            <View style={styles.infoContainer}>
                <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{activeSong.title}</Text>
                <Text style={[styles.artist, { color: theme.text }]} numberOfLines={1}>{activeSong.artist}</Text>
            </View>
            <Separator />
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <TouchableOpacity
                    style={styles.progressBarContainer}
                    onPress={handleSeek}
                    activeOpacity={1}
                >
                    <View style={styles.progressBarBackground}>
                        <LinearGradient
                            colors={["#FF9437", "#FF861D"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={[styles.progressBarFill, { width: `${progressPercentage}%` }]}
                        />
                    </View>
                    <View
                        style={[styles.progressThumb, { left: `${progressPercentage}%` }]}
                    />
                </TouchableOpacity>
                <View style={styles.timeContainer}>
                    <Text style={[styles.time, { color: theme.text }]}>{formatTime(currentTime)}</Text>
                    <Text style={[styles.time, { color: theme.text }]}>{formatTime(activeSong.duration)}</Text>
                </View>
            </View>

            {/* Controls */}
            <View style={styles.controlsContainer}>
                <TouchableOpacity onPress={() => dispatch(setTime(Math.max(0, currentTime - 15)))}>
                    <AntDesign name="step-backward" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => dispatch(setTime(Math.max(0, currentTime - 10)))}>
                    <MaterialIcons name="replay-10" size={24} color={theme.text} />
                </TouchableOpacity>

                {isLoadingAudio ? (
                    <View style={styles.playButton}>
                        <ActivityIndicator size={50} color="#FF861D" />
                    </View>
                ) : (
                    <PlayButton 
                        size={50} 
                        noMargin 
                        isPlaying={isPlaying}
                        onPress={handlePlayPress}
                        style={styles.playButton}
                    />
                )}

                <TouchableOpacity onPress={() => dispatch(setTime(Math.min(activeSong.duration, currentTime + 10)))}>
                    <MaterialIcons name="forward-10" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => dispatch(setTime(Math.min(activeSong.duration, currentTime + 15)))}>
                    <AntDesign name="step-forward" size={24} color={theme.text} />
                </TouchableOpacity>
            </View>

            {/* Secondary Controls */}
            <View style={styles.secondaryControls}>
                <TouchableOpacity style={styles.controlIcon}>
                    <SimpleLineIcons name="speedometer" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlIcon}>
                    <Fontisto name="stopwatch" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlIcon}>
                    <FontAwesome5 name="chromecast" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlIcon}>
                    <FontAwesome5 name="ellipsis-v" size={20} color={theme.text} />
                </TouchableOpacity>
            </View>

            {/* Lyrics Button */}
            <TouchableOpacity style={styles.lyricsButton}>
                <Entypo name="chevron-up" size={24} color={theme.text} />
                <Text style={[styles.lyricsText, { color: theme.text }]}>Lyrics</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 16,
    },
    coverContainer: {
        alignItems: "center",
        marginVertical: 24,
    },
    cover: {
        width: width - 60,
        height: width - 60,
        borderRadius: 60,
    },
    infoContainer: {
        alignItems: "center",
        marginBottom: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 6,
        paddingHorizontal: 16,

    },
    artist: {
        fontSize: 14,
        paddingHorizontal: 20,

    },
    progressContainer: {
        marginBottom: 24,
        marginTop: 10,
        paddingHorizontal: 15,
    },
    progressBarContainer: {
        height: 32,
        marginBottom: 8,
        justifyContent: "center",
    },
    progressBarBackground: {
        height: 8,
        backgroundColor: "#f0f0f0",
        borderRadius: 4,
        overflow: "hidden",
    },
    progressBarFill: {
        height: "100%",
        borderRadius: 2,
    },
    progressThumb: {
        position: "absolute",
        top: 8,
        width: 16,
        height: 16,
        backgroundColor: "#FF861D",
        borderRadius: 8,
        marginLeft: -8,
    },
    timeContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    time: {
        fontSize: 12,
    },
    controlsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 28,
        paddingHorizontal: 40,
    },
    playButton: {
        justifyContent: "center",
        alignItems: "center",
    },
    secondaryControls: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        marginBottom: 28,
        paddingHorizontal: 20,
    },
    controlIcon: {
        padding: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    qualityLabel: {
        fontSize: 10,
        marginTop: 2,
        fontWeight: "600",
    },
    lyricsButton: {
        alignItems: "center",
        paddingVertical: 12,
        marginTop: "auto",
        marginBottom: 16,
    },
    lyricsText: {
        fontSize: 14,
        fontWeight: "600",
    },
});

export default Player;