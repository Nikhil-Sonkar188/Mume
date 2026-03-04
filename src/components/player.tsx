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
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Feather from '@expo/vector-icons/Feather';
import Separator from "./seperator";
import PlayButton from "./PlayButton";
import Queue from '../Modal_Component/Queue';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useTheme } from '../theme/ThemeContext';
import type { RootState } from '../store';
import { setSong, togglePlay, setIsPlaying, setTime, seek, toggleFavorite, setActiveAudioUrl, setCurrentQuality, setAvailableQualities, resetPlayback } from '../store/playerSlice';
import AudioManager from '../utils/audioManager';
import DownloadManager from '../utils/downloadManager';
import { addDownloadedSong, updateDownloadProgress, markSongAsDownloaded, markDownloadFailed } from '../store/downloadsSlice';

import { selectAudioUrlByNetwork, getAvailableQualities, getBestAudioUrl } from '../utils/audioHelper';
import { addFavorite, removeFavorite } from '../store/favoritesSlice';
import { selectQueueSongs, selectCurrentQueueIndex } from '../store/selectors/queueSelectors';
import { setCurrentQueueIndex, removeFromQueue } from '../store/queueSlice';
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
    
    // Get queue songs and current index for auto-play
    const queueSongs = useAppSelector(selectQueueSongs);
    const queueIndex = useAppSelector(selectCurrentQueueIndex);
    
    // Get downloads to check for local files
    const downloads = useAppSelector((state: any) => {
        const downloadSongs = state.downloads?.songs;
        return Array.isArray(downloadSongs) ? downloadSongs : [];
    });

    // State declarations - must be before effects that use them
    const [isSelectingQuality, setIsSelectingQuality] = useState(false);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    const [duration, setDuration] = useState(0);
    const [soundLoaded, setSoundLoaded] = useState(false);
    const [showQueueModal, setShowQueueModal] = useState(false);
    const [showOptionsMenu, setShowOptionsMenu] = useState(false);

    // Track if song was set from queue auto-play (not from route params)
    const isQueueAutoPlayRef = useRef<boolean>(false);
    
    // Use focus effect to detect navigation to Player with new song params
    useFocusEffect(
        React.useCallback(() => {
            console.log('[Player] Screen focused, route.params:', {
                songId: route.params?.song?.id,
                skipSync: route.params?.skipSync
            });
            
            // Skip if play button set skipSync flag (already dispatched setSong)
            if (route.params?.skipSync) {
                console.log('[Player] Skipping focus sync (play button already set song)');
                return;
            }
            
            if (isQueueAutoPlayRef.current) {
                console.log('[Player] Focus detected but isQueueAutoPlayRef is true, skipping');
                return;
            }
            
            const paramSong = route.params?.song;
            if (paramSong && paramSong.id !== currentSong?.id) {
                console.log('[Player] New song in route params (from focus), setting it:', paramSong.title);
                dispatch(setSong(paramSong));
            }
        }, [route.key, currentSong?.id, dispatch])
    );

    // if we got a song via props/route and it's different, set it
    // But skip if we just auto-played from queue to avoid resetting it
    useEffect(() => {
        console.log('[Player] Route sync effect triggered');
        console.log('[Player] song from route:', song ? { id: song.id, title: song.title, hasDownloadUrl: !!song.downloadUrl } : 'NULL');
        console.log('[Player] currentSong:', currentSong ? { id: currentSong.id, title: currentSong.title } : 'NULL');
        
        if (isQueueAutoPlayRef.current) {
            console.log('[Player] Skipping route sync because isQueueAutoPlayRef is true');
            isQueueAutoPlayRef.current = false; // Reset flag
            return;
        }
        
        if (song && song.id !== currentSong?.id) {
            console.log('[Player] Dispatching setSong with:', song);
            dispatch(setSong(song));
        }
    }, [song?.id, dispatch]);

    // Load audio URL when song changes
    useEffect(() => {
        if (!currentSong) {
            console.log('[Player] No current song, skipping audio URL load');
            return;
        }

        if (currentAudioUrl) {
            console.log('[Player] Audio URL already set, skipping load');
            return;
        }

        console.log('[Player] Loading audio URL for song:', currentSong.title);
        setIsLoadingAudio(true);

        const loadAudioUrl = async () => {
            try {
                // Check if we have a downloaded version of this song
                const downloadedVersion = downloads && downloads.length > 0 
                    ? downloads.find((d: any) => d && d.id === currentSong.id && d.status === 'completed' && d.filePath)
                    : null;
                
                if (downloadedVersion && downloadedVersion.filePath) {
                    console.log('[Player] Using local downloaded file:', downloadedVersion.filePath);
                    dispatch(setActiveAudioUrl(downloadedVersion.filePath));
                    dispatch(setCurrentQuality('local'));
                    setIsLoadingAudio(false);
                    return;
                }

                // Otherwise, load from network
                console.log('[Player] Calling selectAudioUrlByNetwork for:', currentSong.id);
                const result = await selectAudioUrlByNetwork(currentSong);
                console.log('[Player] Audio URL result:', { 
                    hasUrl: !!result.url, 
                    quality: result.quality,
                    speed: result.speed,
                    urlPreview: result.url ? result.url.substring(0, 50) : 'NONE'
                });
                
                if (result.url) {
                    dispatch(setActiveAudioUrl(result.url));
                    if (result.quality) {
                        dispatch(setCurrentQuality(result.quality));
                    }
                } else {
                    console.warn('[Player] No audio URL available for song:', currentSong.title);
                }
            } catch (error) {
                console.error('[Player] Error loading audio URL:', error);
            } finally {
                setIsLoadingAudio(false);
            }
        };

        loadAudioUrl();
    }, [currentSong?.id, downloads, dispatch]);

    // Reset next song trigger flag when song changes
    useEffect(() => {
        nextSongTriggeredRef.current = false;
    }, [currentSong?.id]);

    // fallback default if still missing
    const default_song: Song = {
        id: 'unknown',
        title: 'Unknown Song',
        artist: 'Unknown Artist',
        image: 'https://via.placeholder.com/300',
        duration: 0,
    };
    const activeSong = currentSong || default_song;

    // Ensure image is a valid string URL
    const imageUrl = activeSong && typeof activeSong.image === 'string' ? activeSong.image : "https://via.placeholder.com/300";

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    // Handle seek on progress bar press
    const handleSeek = (event: any) => {
        const { locationX } = event.nativeEvent;
        const progressBarWidth = width - 32;
        const percentage = Math.max(0, Math.min(100, (locationX / progressBarWidth) * 100));
        const newTime = (percentage / 100) * activeSong.duration;
        const seekTime = Math.floor(newTime);
        
        // Seek audio immediately
        if (soundRef.current) {
            try {
                soundRef.current.setCurrentTime(seekTime);
            } catch (e) {
                // Seek error
            }
        }
        // Update Redux
        dispatch(setTime(seekTime));
    };

    // Use Redux currentTime instead of local progress for persistent state across screens
    const progress = currentTime;
    
    // Use ref to store Sound instance
    const soundRef = useRef<any>(null);
    const progressIntervalRef = useRef<any>(null);
    const audioManager = AudioManager.getInstance();
    
    // Track if we've already triggered next song for current completion
    const nextSongTriggeredRef = useRef<boolean>(false);
    
    // Get sound reference from AudioManager and set duration
    // The actual sound creation is handled by useAudioPlayback hook in App.tsx
    useEffect(() => {
        if (!currentAudioUrl) {
            setSoundLoaded(false);
            return;
        }

        // Get existing sound from AudioManager (created by useAudioPlayback)
        const sound = audioManager.getSound(currentAudioUrl);
        if (sound) {
            soundRef.current = sound;
            try {
                const dur = sound.getDuration();
                setDuration(dur);
                setSoundLoaded(true);
            } catch (e) {
                setSoundLoaded(true);
            }
        }
    }, [currentAudioUrl, audioManager]);
    
    // Continuously sync audio progress to Redux for smooth playback and persistence
    useEffect(() => {
        if (!soundRef.current || !isPlaying) {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
            return;
        }
        
        // Update progress at comfortable intervals for smooth UX without jank (every 500ms)
        const updateProgress = () => {
            if (soundRef.current && isPlaying) {
                soundRef.current.getCurrentTime((audioTime: number) => {
                    dispatch(setTime(Math.floor(audioTime)));
                });
            }
        };
        
        updateProgress();
        progressIntervalRef.current = setInterval(updateProgress, 500);
        
        return () => {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
        };
    }, [isPlaying, dispatch]);
    
    // Calculate progress percentage from Redux state
    const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

    // Detect song completion and auto-play next from queue
    useEffect(() => {
        if (!isPlaying || duration === 0 || currentTime === 0) {
            return;
        }

        // Check if song has finished (within 1 second of end)
        const isFinished = duration > 0 && currentTime >= duration - 1;
        
        if (isFinished && !nextSongTriggeredRef.current) {
            console.log('[Player] Current song finished. Checking queue for next song...');
            console.log('[Player] Queue state - queueSongs:', queueSongs?.length || 0, 'queueIndex:', queueIndex);
            nextSongTriggeredRef.current = true; // Mark as triggered to avoid duplicate calls
            
            // If queue has songs, play the next one
            if (queueSongs && queueSongs.length > 0) {
                console.log('[Player] Queue has', queueSongs.length, 'songs, current index:', queueIndex);
                
                // Determine next index
                // If we're not currently playing from the queue (queueIndex < 0), start at 0
                // Otherwise, go to the next song
                let nextIndex = queueIndex < 0 ? 0 : queueIndex + 1;
                console.log('[Player] Next index would be:', nextIndex);
                
                if (nextIndex < queueSongs.length) {
                    const nextSong = queueSongs[nextIndex];
                    console.log(`[Player] Auto-playing next song from queue (index ${nextIndex}): ${nextSong.title}`);
                    
                    // Mark that we're setting song from queue auto-play
                    isQueueAutoPlayRef.current = true;
                    
                    // Remove the completed song from queue (if it was from queue)
                    if (queueIndex >= 0) {
                        console.log(`[Player] Removing completed song at index ${queueIndex} from queue`);
                        dispatch(removeFromQueue(queueIndex));
                    }
                    
                    // Update queue index - after removal, next song index stays the same
                    const newIndex = queueIndex >= 0 ? queueIndex : 0;
                    dispatch(setCurrentQueueIndex(newIndex));
                    
                    // Set the next song as current
                    dispatch(setSong({
                        id: nextSong.id,
                        title: nextSong.title,
                        artist: nextSong.artist,
                        image: nextSong.image,
                        duration: nextSong.duration,
                        downloadUrl: nextSong.downloadUrl,
                    } as any));
                    
                    // Reset playback time
                    dispatch(setTime(0));
                    
                    // Navigate to Player screen if not already there
                    if (route.name !== 'Player') {
                        navigation.navigate('Player', {
                            song: {
                                id: nextSong.id,
                                title: nextSong.title,
                                artist: nextSong.artist,
                                image: nextSong.image,
                                duration: nextSong.duration,
                                downloadUrl: nextSong.downloadUrl,
                            }
                        });
                    }
                    
                    // Get audio URL for next song
                    try {
                        selectAudioUrlByNetwork({
                            id: nextSong.id,
                            name: nextSong.title,
                            artists: { primary: [{ name: nextSong.artist }] },
                            downloadUrl: nextSong.downloadUrl,
                        } as any).then((result) => {
                            if (result.url) {
                                dispatch(setActiveAudioUrl(result.url));
                                dispatch(setCurrentQuality(result.quality));
                                console.log(`[Player] Audio URL loaded for next song, quality: ${result.quality}`);
                            }
                        }).catch((error) => {
                            console.log(`[Player] Error loading audio URL for next song: ${error}`);
                            // Try best URL as fallback
                            const fallbackUrl = getBestAudioUrl({
                                downloadUrl: nextSong.downloadUrl,
                            } as any);
                            if (fallbackUrl) {
                                dispatch(setActiveAudioUrl(fallbackUrl));
                                dispatch(setCurrentQuality('high'));
                            }
                        });
                    } catch (error) {
                        console.log(`[Player] Exception getting audio URL: ${error}`);
                    }
                } else {
                    console.log('[Player] No more songs in queue. nextIndex:', nextIndex, 'queueLength:', queueSongs.length);
                }
            } else {
                console.log('[Player] Queue is empty or undefined. queueSongs:', queueSongs?.length || 'undefined');
            }
        } else if (!isFinished) {
            // Reset the flag when song is no longer finished
            nextSongTriggeredRef.current = false;
        }
    }, [currentTime, duration, isPlaying, queueSongs, queueIndex, dispatch, route.name, navigation]);

    // Calculate buffering time based on selected quality
    const getBufferingTime = (quality: string): number => {
        // More buffering for lower quality (slower download)
        const bufferingMap: Record<string, number> = {
            '12kbps': 3000,   // 3 seconds for very low quality
            '48kbps': 2500,   // 2.5 seconds for low quality
            '96kbps': 2000,   // 2 seconds for medium quality
            '160kbps': 1500,  // 1.5 seconds for high quality
            '320kbps': 1000,  // 1 second for highest quality
        };
        return bufferingMap[quality] || 2000; // Default 2 seconds
    };

    const handlePlayPress = async () => {
        console.log('[Player] handlePlayPress called');
        console.log('[Player] activeSong:', activeSong?.title);
        console.log('[Player] soundRef.current:', soundRef.current ? 'EXISTS' : 'NULL');
        console.log('[Player] isLoadingAudio:', isLoadingAudio);
        
        if (activeSong && !soundRef.current && !isLoadingAudio) {
            console.log('[Player] Audio not loaded yet, loading it first');
            // Audio not loaded yet, load it first with automatic quality selection
            setIsLoadingAudio(true);
            try {
                // Set available qualities
                const available = getAvailableQualities(activeSong);
                dispatch(setAvailableQualities(available));

                // Automatically select quality based on network speed
                const result = await selectAudioUrlByNetwork(activeSong);
                console.log('[Player] Selected quality:', result.quality);
                
                if (result.url) {
                    dispatch(setActiveAudioUrl(result.url));
                    dispatch(setCurrentQuality(result.quality));
                    
                    // Wait for buffering based on selected quality
                    const bufferingTime = getBufferingTime(result.quality);
                    console.log('[Player] Buffering for', bufferingTime, 'ms');
                    setTimeout(() => {
                        console.log('[Player] Buffering done, toggling play');
                        dispatch(togglePlay());
                    }, bufferingTime);
                }
            } catch (e) {
                console.log('[Player] Error loading audio:', e);
                // Fallback to best URL if network speed measurement fails
                try {
                    const fallbackUrl = getBestAudioUrl(activeSong);
                    if (fallbackUrl) {
                        dispatch(setActiveAudioUrl(fallbackUrl));
                        dispatch(setCurrentQuality('high'));
                        const bufferingTime = getBufferingTime('160kbps');
                        setTimeout(() => {
                            dispatch(togglePlay());
                        }, bufferingTime);
                    }
                } catch (fallbackError) {
                    // Error fallback
                }
            } finally {
                setIsLoadingAudio(false);
            }
        } else if (soundRef.current) {
            console.log('[Player] Audio already loaded, toggling play');
            // Audio already loaded, just toggle play/pause
            dispatch(togglePlay());
        } else {
            console.log('[Player] Unable to play - soundRef is null and audio is loading');
        }
    };

    const handleDownload = async () => {
        if (!activeSong || !activeSong.downloadUrl || activeSong.downloadUrl.length === 0) {
            console.log('[Player] No download URL available for song');
            return;
        }

        // Get the best audio URL for download
        const downloadUrl = Array.isArray(activeSong.downloadUrl) ? activeSong.downloadUrl[0] : activeSong.downloadUrl;
        if (!downloadUrl) {
            console.log('[Player] No valid download URL');
            return;
        }

        // Create a safe filename
        const fileName = `${activeSong.id}-${activeSong.title.replace(/[^a-zA-Z0-9]/g, '_')}.mp3`;

        try {
            // Add song to downloads with initial progress
            dispatch(addDownloadedSong({
                id: activeSong.id,
                title: activeSong.title,
                artist: activeSong.artist,
                image: activeSong.image,
                duration: activeSong.duration,
                downloadUrl: activeSong.downloadUrl,
                downloadedAt: Date.now(),
            }));

            console.log('[Player] Starting download for:', activeSong.title);

            // Start the actual download
            const downloadManager = DownloadManager.getInstance();
            const result = await downloadManager.download({
                url: downloadUrl,
                fileName,
                onProgress: (progress) => {
                    console.log(`[Player] Download progress for ${activeSong.title}: ${progress}%`);
                    dispatch(updateDownloadProgress({
                        id: activeSong.id,
                        progress: Math.round(progress),
                    }));
                },
            });

            if (result.success && result.filePath) {
                console.log('[Player] Download completed:', result.filePath);
                dispatch(markSongAsDownloaded({
                    id: activeSong.id,
                    filePath: result.filePath,
                }));
            } else {
                console.error('[Player] Download failed:', result.error);
                dispatch(markDownloadFailed({
                    id: activeSong.id,
                    error: result.error || 'Unknown error',
                }));
            }

            setShowOptionsMenu(false);
        } catch (error: any) {
            console.error('[Player] Error starting download:', error);
            dispatch(markDownloadFailed({
                id: activeSong.id,
                error: error.message || 'Download error',
            }));
        }
    };


    // Cleanup on unmount - preserve audio for background playback
    useEffect(() => {
        
        return () => {
            // Only clear component-local intervals, don't clear audio from AudioManager
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
            // Don't set soundRef to null - let it keep reference
            // AudioManager will maintain the sound object
        };
    }, []);

    // Helper function to seek audio and sync Redux
    const handleAudioSeek = (seekTime: number) => {
        const clampedTime = Math.max(0, Math.min(activeSong.duration, seekTime));
        if (soundRef.current) {
            try {
                soundRef.current.setCurrentTime(clampedTime);
            } catch (e) {
                // Seek error
            }
        }
        dispatch(setTime(Math.floor(clampedTime)));
    };

    // Handle queue song selection - play immediately
    const handleQueueSongSelect = (song: Song) => {
        console.log('[Player] Queue song selected:', song.title);
        dispatch(setSong(song));
        dispatch(setIsPlaying(true));
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Feather name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowOptionsMenu(!showOptionsMenu)}>
                    <AntDesign name="ellipsis" size={12} color={theme.text} style={{ borderWidth: 1, borderColor: theme.text, borderRadius: 24, padding: 5, }} />
                </TouchableOpacity>
            </View>

            {/* Options Menu Modal */}
            <Modal
                transparent
                visible={showOptionsMenu}
                animationType="fade"
                onRequestClose={() => setShowOptionsMenu(false)}
            >
                <TouchableOpacity 
                    style={{ flex: 1 }}
                    onPress={() => setShowOptionsMenu(false)}
                >
                    <View style={styles.menuOverlay}>
                        <TouchableOpacity 
                            style={[styles.menuItem, { backgroundColor: theme.background, borderColor: theme.text }]}
                            onPress={() => {
                                handleDownload();
                            }}
                        >
                            <Ionicons name="download" size={18} color={theme.text} />
                            <Text style={{ color: theme.text, marginLeft: 12, fontSize: 16 }}>Download</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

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
                    <Text style={[styles.time, { color: theme.text }]}>{formatTime(progress)}</Text>
                    <Text style={[styles.time, { color: theme.text }]}>{formatTime(duration)}</Text>
                </View>
            </View>

            {/* Controls */}
            <View style={styles.controlsContainer}>
                <TouchableOpacity onPress={() => handleAudioSeek(currentTime - 15)}>
                    <AntDesign name="step-backward" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleAudioSeek(currentTime - 10)}>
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

                <TouchableOpacity onPress={() => handleAudioSeek(currentTime + 10)}>
                    <MaterialIcons name="forward-10" size={24} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleAudioSeek(currentTime + 15)}>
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

                <TouchableOpacity 
                    style={styles.controlIcon}
                    onPress={() => setShowQueueModal(true)}
                >
                    <FontAwesome5 name="ellipsis-v" size={20} color={theme.text} />
                </TouchableOpacity>
            </View>

            {/* Queue Modal */}
            <Queue 
                visible={showQueueModal}
                onClose={() => setShowQueueModal(false)}
                currentSong={currentSong}
                upcomingSongs={queueSongs}
                onPlay={handleQueueSongSelect}
            />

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
    menuOverlay: {
        position: 'absolute',
        top: 50,
        right: 16,
        borderRadius: 8,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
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