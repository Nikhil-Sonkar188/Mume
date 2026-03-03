import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../theme/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import SortModal from "../../../Modal_Component/sort";
import { SORT_OPTIONS } from "../../../Constants/filter";
import ArtistMenu, { Artist } from "../../../Modal_Component/artist_menu";
import Separator from "../../../components/seperator";

const ARTISTS: Artist[] = [
    {
        id: "1",
        title: "Ariana Grande",
        albums: 1,
        songs: 20,
        image: "https://picsum.photos/200?1",
    },
    {
        id: "2",
        title: "The Weeknd",
        albums: 1,
        songs: 16,
        image: "https://picsum.photos/200?2",
    },
    {
        id: "3",
        title: "Acidrap",
        albums: 2,
        songs: 28,
        image: "https://picsum.photos/200?3",
    },
    {
        id: "4",
        title: "Ania Szarmarch",
        albums: 1,
        songs: 12,
        image: "https://picsum.photos/200?4",
    },
    {
        id: "5",
        title: "Troye Sivan",
        albums: 1,
        songs: 14,
        image: "https://picsum.photos/200?5",
    },
    {
        id: "6",
        title: "Ryan Jones",
        albums: 2,
        songs: 24,
        image: "https://picsum.photos/200?6",
    },
];

export default function ArtistsScreen() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const [sortVisible, setSortVisible] = useState(false);
    const [selectedSort, setSelectedSort] = useState("Date Added");
    const [artistOptionsVisible, setArtistOptionsVisible] = useState(false);
    const [activeArtist, setActiveArtist] = useState<Artist | null>(null);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.count, { color: theme.text }]}>85 artists</Text>

                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setSortVisible(true)}
                >
                    <Text style={styles.sortText}>{selectedSort}</Text>
                    <Ionicons name="swap-vertical" size={16} color="#FF7A00" />
                </TouchableOpacity>

                {/* Sort popup */}
                <SortModal
                    visible={sortVisible}
                    options={SORT_OPTIONS}
                    selected={selectedSort}
                    onClose={() => setSortVisible(false)}
                    onSelect={(opt) => setSelectedSort(opt)}
                />
            </View>
            <Separator />
            {/* Artists List */}
            <FlatList
                data={ARTISTS}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 24 }}
                renderItem={({ item }) => (
                    <View>
                        <TouchableOpacity
                            style={styles.artistRow}
                            activeOpacity={0.7}
                            onPress={() => navigation.navigate('AlbumDetails', { album: item })}
                        >
                            <Image source={{ uri: item.image }} style={styles.avatar} />

                            <View style={styles.artistInfo}>
                                <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
                                    {item.title}
                                </Text>
                                <Text style={styles.meta} numberOfLines={1}>
                                    {item.albums} Album{item.albums !== 1 ? "s" : ""} | {item.songs} Songs
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() => {
                                    setActiveArtist(item);
                                    setArtistOptionsVisible(true);
                                }}
                            >
                                <Ionicons
                                    name="ellipsis-vertical"
                                    size={18}
                                    color="#777"
                                />
                            </TouchableOpacity>
                        </TouchableOpacity>

                    </View>
                )}
            />
            <ArtistMenu
                visible={artistOptionsVisible}
                artist={activeArtist ?? undefined}
                onClose={() => setArtistOptionsVisible(false)}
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
    artistRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 12,
    },
    artistInfo: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: "600",
    },
    meta: {
        fontSize: 12,
        color: "#777",
        marginTop: 2,
    },
});
