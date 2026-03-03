import React, { useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    PanResponder,
} from "react-native";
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
import { setSong, togglePlay, setTime, seek, toggleFavorite } from '../store/playerSlice';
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
    } = useAppSelector((state: any) => state.player);

    // if we got a song via props/route and it's different, set it
    useEffect(() => {
        if (song && song.id !== currentSong?.id) {
            dispatch(setSong(song));
        }
    }, [song, currentSong, dispatch]);

    // fallback default if still missing
    const activeSong = currentSong || {
        id: "1",
        title: "Starboy",
        artist: "The Weeknd, Daft Punk",
        image: "https://picsum.photos/300?1",
        duration: 230,
    };

    // Ensure image is a valid string URL
    const imageUrl = typeof activeSong.image === 'string' ? activeSong.image : "https://via.placeholder.com/300";

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const progressPercentage = (currentTime / activeSong.duration) * 100;

    // Handle seek on progress bar press
    const handleSeek = (event: any) => {
        const { locationX } = event.nativeEvent;
        const progressBarWidth = width - 32; // Account for horizontal padding
        const percentage = Math.max(0, Math.min(100, (locationX / progressBarWidth) * 100));
        const newTime = (percentage / 100) * activeSong.duration;
        dispatch(setTime(Math.floor(newTime)));
    };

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

                <TouchableOpacity
                    style={styles.playButton}
                    onPress={() => dispatch(togglePlay())}
                >
                    <PlayButton size={50} noMargin />
                </TouchableOpacity>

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