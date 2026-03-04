import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { ThemeColors } from '../../theme/colors';

const { width } = Dimensions.get('window');

interface ProgressBarProps {
  progress: number;
  duration: number;
  theme: ThemeColors;
  onSeek: (percentage: number) => void;
  isDisabled?: boolean;
}

/**
 * Presentational component for progress bar
 * Pure component that only renders based on props
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  duration,
  theme,
  onSeek,
  isDisabled = false,
}) => {
  const progressPercentage = duration > 0 ? (progress / duration) * 100 : 0;

  const handleSeek = (event: any) => {
    if (isDisabled) return;
    const { locationX } = event.nativeEvent;
    const progressBarWidth = width - 32; // Account for horizontal padding
    const percentage = Math.max(0, Math.min(100, (locationX / progressBarWidth) * 100));
    onSeek(percentage);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handleSeek}
        disabled={isDisabled}
        style={styles.progressBarContainer}
      >
        <View
          style={[
            styles.progressBar,
            { backgroundColor: theme.primary },
            { width: `${progressPercentage}%` },
          ]}
        />
      </TouchableOpacity>
      <View style={styles.timeContainer}>
        <Text style={[styles.timeText, { color: theme.text }]}>
          {formatTime(progress)}
        </Text>
        <Text style={[styles.timeText, { color: theme.text }]}>
          {formatTime(duration)}
        </Text>
      </View>
    </View>
  );
};

interface PlaybackControlsProps {
  isPlaying: boolean;
  isLoading: boolean;
  onTogglePlay: () => void;
  theme: ThemeColors;
}

/**
 * Presentational component for playback controls (Play/Pause button)
 */
export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  isLoading,
  onTogglePlay,
  theme,
}) => {
  if (isLoading) {
    return (
      <View style={styles.playButtonContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={onTogglePlay}
      style={[styles.playButton, { backgroundColor: theme.primary }]}
    >
      <MaterialIcons
        name={isPlaying ? 'pause' : 'play-arrow'}
        size={40}
        color={theme.background}
      />
    </TouchableOpacity>
  );
};

interface QualityDisplayProps {
  currentQuality: string | undefined;
  availableQualities: string[];
  isLoading: boolean;
  theme: ThemeColors;
  onQualitySelect: (quality: string) => void;
}

/**
 * Presentational component for quality display and selection
 */
export const QualityDisplay: React.FC<QualityDisplayProps> = ({
  currentQuality,
  availableQualities,
  isLoading,
  theme,
  onQualitySelect,
}) => {
  if (isLoading || !currentQuality) {
    return (
      <View style={styles.qualityContainer}>
        <Text style={[styles.qualityText, { color: theme.text }]}>
          {isLoading ? 'Loading...' : 'Select Quality'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.qualityContainer}>
      <Text style={[styles.qualityLabel, { color: theme.text }]}>
        Quality:
      </Text>
      <Text style={[styles.qualityValue, { color: theme.primary }]}>
        {currentQuality}
      </Text>
      {availableQualities.length > 1 && (
        <Text style={[styles.qualityHint, { color: theme.text }]}>
          ({availableQualities.length} available)
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  progressBarContainer: {
    marginVertical: 10,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  playButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 20,
  },
  qualityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  qualityLabel: {
    fontSize: 12,
    marginRight: 8,
  },
  qualityValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '500',
  },
  qualityHint: {
    fontSize: 10,
    marginLeft: 8,
  },
});
