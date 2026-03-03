import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
} from "react-native";
import PlayButton from "../../../components/PlayButton";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import SortModal from "../../../Modal_Component/sort";
import MenuModal, { Song } from "../../../Modal_Component/menu";
import { SORT_OPTIONS } from "../../../Constants/filter";
import Separator from "../../../components/seperator";

const SONGS: Song[] = [
    {
        id: "1",
        title: "Starboy",
        artist: "The Weeknd, Daft Punk",
        duration: "03:50",
        image: "https://picsum.photos/200?1",
    },
    {
        id: "2",
        title: "Disafddddddddddddddddddddddddddddddddddddddddddddddddddddster",
        artist: "Conadvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvfsssssssssssssssssssssssssvvvvvvvvvvvvvvvfvn Gray",
        duration: "03:58",
        image: "https://picsum.photos/200?2",
    },
    {
        id: "3",
        title: "HANDSOME",
        artist: "Warren Hue",
        duration: "04:45",
        image: "https://picsum.photos/200?3",
    },
    {
        id: "4",
        title: "Sharks",
        artist: "Imagine Dragons",
        duration: "05:23",
        image: "https://picsum.photos/200?4",
    },
    {
        id: "5",
        title: "Fly Me To The Sun",
        artist: "Romantic Echoes",
        duration: "04:20",
        image: "https://picsum.photos/200?5",
    },
];

export default function App() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const [sortVisible, setSortVisible] = useState(false);
    const [selectedSort, setSelectedSort] = useState("Ascending");
    const [optionsVisible, setOptionsVisible] = useState(false);
    const [activeSong, setActiveSong] = useState<Song | null>(null);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.count, { color: theme.text }]}>560 songs</Text>

                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setSortVisible(true)}
                >
                    <Text style={styles.sortText}>{selectedSort}</Text>
                    <Ionicons name="swap-vertical" size={16} color={theme.text} />
                </TouchableOpacity>

                {/* inline popup */}
                <SortModal
                    visible={sortVisible}
                    options={SORT_OPTIONS}
                    selected={selectedSort}
                    onClose={() => setSortVisible(false)}
                    onSelect={(opt) => setSelectedSort(opt)}
                />
            </View>
            <Separator />
            {/* Songs List */}
            <FlatList
                data={SONGS}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 24 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.songRow}
                        onPress={() => {
                            navigation.navigate('Player', { 
                                song: {
                                    id: item.id,
                                    title: item.title,
                                    artist: item.artist,
                                    image: item.image,
                                    duration: parseInt(item.duration.split(':')[0]) * 60 + parseInt(item.duration.split(':')[1]),
                                }
                            });
                        }}
                    >
                        <Image source={{ uri: item.image }} style={styles.cover} />

                        <View style={styles.songInfo}>
                            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                                {item.title}
                            </Text>
                            <Text style={[styles.meta, { color: theme.text }]} numberOfLines={1}>
                                {item.artist.length > 20 ? item.artist.substring(0, 20) + '...' : item.artist}  |  {item.duration} mins
                            </Text>
                        </View>

                        {/* example: give smaller icon in list rows */}
                        <PlayButton size={20} />

                        <TouchableOpacity
                            onPress={(e) => {
                                e.stopPropagation();
                                setActiveSong(item);
                                setOptionsVisible(true);
                            }}
                        >
                            <Ionicons
                                name="ellipsis-vertical"
                                size={18}
                                color={theme.text}
                            />
                        </TouchableOpacity>
                    </TouchableOpacity>

                )}
            />

            {/* Options sheet for selected song */}
            <MenuModal
                visible={optionsVisible}
                song={activeSong ?? undefined}
                onClose={() => setOptionsVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    header: {
        position: "relative",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 10,
        paddingTop: 20,
        paddingBottom: 10,
    },
    count: {
        fontSize: 18,
        fontWeight: "600",
    },
    sortBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        
    },
    sortText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FF7A00",
    },
    songRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    cover: {
        width: 52,
        height: 52,
        borderRadius: 15,
        marginRight: 12,
    },
    songInfo: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: "600",
    },
    meta: {
        fontSize: 12,
        marginTop: 2,
    },
});