import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface PlayButtonProps {
    onPress?: () => void;
    style?: ViewStyle | ViewStyle[];
    /** width and height of the circular button */
    size?: number;
    /** remove default right margin */
    noMargin?: boolean;
    /** show pause icon instead of play icon */
    isPlaying?: boolean;
    /** whether to show pause icon when playing (default: true). If false, always shows play icon */
    showPauseIcon?: boolean;
}

export default function PlayButton({ onPress, style, size = 30, noMargin = false, isPlaying = false, showPauseIcon = true }: PlayButtonProps) {
    const dynamicStyle: ViewStyle = {
        width: size,
        height: size,
        borderRadius: size / 2,
    };
    // make icon size proportional to button diameter
    const iconSize = Math.round(size * 0.5);
    // add a small gap before icon based on size
    const spacerWidth = Math.round(size * 0.1);
    
    const handlePress = () => {
        console.log('[PlayButton] Pressed! isPlaying:', isPlaying);
        onPress?.();
    };
    
    return (
        <TouchableOpacity
            style={[
                styles.playBtn,
                dynamicStyle,
                noMargin && { marginRight: 0 },
                style,
            ]}
            onPress={handlePress}
            activeOpacity={0.7}
        >
        <LinearGradient
            style={StyleSheet.absoluteFill}
            colors={['#FF9538', '#FF8A25']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        />
        {/* spacer view only shows when paused */}
        {!(isPlaying && showPauseIcon) && <View style={{ width: spacerWidth }} />}
        <Ionicons name={(isPlaying && showPauseIcon) ? "pause" : "play"} size={iconSize} color="#FFF" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
    playBtn: {
        // base values will be overridden by dynamic prop
        width: 30,
        height: 30,
        borderRadius: 15,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: "row",
        marginRight: 12,
    },
});