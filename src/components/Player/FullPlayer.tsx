import {
	View,
	Text,
	StyleSheet,
	Image,
	TouchableOpacity,
	Animated,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { usePlayer } from '../../features/player/usePlayer';
import { useTheme } from '../../features/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { QueueModal } from './QueueModal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface FullPlayerProps {
	onClose: () => void;
	style?: any;
}

export const FullPlayer = ({ onClose, style }: FullPlayerProps) => {
	const {
		currentTrack,
		isPlaying,
		play,
		pause,
		next,
		previous,
		progressMs,
		seek,
		shuffleState,
		repeatState,
		toggleShuffle,
		toggleRepeat,
	} = usePlayer();
	const { colors } = useTheme();
	const insets = useSafeAreaInsets();
	const [localProgress, setLocalProgress] = useState(0);
	const [isSeeking, setIsSeeking] = useState(false);
	const [showQueue, setShowQueue] = useState(false);

	useEffect(() => {
		if (!isSeeking) {
			setLocalProgress(progressMs);
		}
	}, [progressMs, isSeeking]);

	useEffect(() => {
		let interval: NodeJS.Timeout;
		if (isPlaying && !isSeeking && currentTrack) {
			interval = setInterval(() => {
				setLocalProgress((prev) =>
					Math.min(prev + 100, currentTrack.duration_ms)
				);
			}, 100);
		}
		return () => clearInterval(interval);
	}, [isPlaying, isSeeking, currentTrack]);

	if (!currentTrack) return null;

	const formatTime = (ms: number) => {
		const totalSeconds = Math.floor(ms / 1000);
		const minutes = Math.floor(totalSeconds / 60);
		const seconds = totalSeconds % 60;
		return `${minutes}:${seconds.toString().padStart(2, '0')}`;
	};

	return (
		<Animated.View
			style={[
				styles.container,
				{ backgroundColor: colors.background, paddingTop: insets.top },
				style,
			]}
		>
			<View style={styles.header}>
				<TouchableOpacity onPress={onClose} style={styles.closeButton}>
					<Ionicons name='chevron-down' size={32} color={colors.text} />
				</TouchableOpacity>
				<Text style={[styles.headerTitle, { color: colors.text }]}>
					Now Playing
				</Text>
				<TouchableOpacity
					onPress={() => setShowQueue(true)}
					style={styles.closeButton}
				>
					<Ionicons name='list' size={28} color={colors.text} />
				</TouchableOpacity>
			</View>

			<View style={styles.content}>
				<Image
					source={{ uri: currentTrack.album.images[0]?.url }}
					style={styles.artwork}
				/>

				<View style={styles.trackInfo}>
					<Text style={[styles.title, { color: colors.text }]}>
						{currentTrack.name}
					</Text>
					<Text style={[styles.artist, { color: colors.textSecondary }]}>
						{currentTrack.artists.map((a) => a.name).join(', ')}
					</Text>
				</View>

				<View style={styles.progressContainer}>
					<Slider
						style={styles.slider}
						minimumValue={0}
						maximumValue={currentTrack.duration_ms}
						value={localProgress}
						onValueChange={(val) => {
							setIsSeeking(true);
							setLocalProgress(val);
						}}
						onSlidingComplete={(val) => {
							seek(val);
							setIsSeeking(false);
						}}
						minimumTrackTintColor={colors.primary}
						maximumTrackTintColor={colors.border}
						thumbTintColor={colors.primary}
					/>
					<View style={styles.timeContainer}>
						<Text style={[styles.timeText, { color: colors.textSecondary }]}>
							{formatTime(localProgress)}
						</Text>
						<Text style={[styles.timeText, { color: colors.textSecondary }]}>
							{formatTime(currentTrack.duration_ms)}
						</Text>
					</View>
				</View>

				<View style={styles.controls}>
					<TouchableOpacity onPress={toggleShuffle}>
						<Ionicons
							name='shuffle'
							size={24}
							color={shuffleState ? colors.primary : colors.textSecondary}
						/>
					</TouchableOpacity>

					<TouchableOpacity onPress={previous}>
						<Ionicons name='play-skip-back' size={40} color={colors.text} />
					</TouchableOpacity>

					<TouchableOpacity
						onPress={() => (isPlaying ? pause() : play())}
						style={styles.playButton}
					>
						<Ionicons
							name={isPlaying ? 'pause-circle' : 'play-circle'}
							size={80}
							color={colors.primary}
						/>
					</TouchableOpacity>

					<TouchableOpacity onPress={next}>
						<Ionicons name='play-skip-forward' size={40} color={colors.text} />
					</TouchableOpacity>

					<TouchableOpacity onPress={toggleRepeat}>
						<View>
							<Ionicons
								name={repeatState === 'off' ? 'repeat' : 'repeat'}
								size={24}
								color={
									repeatState !== 'off' ? colors.primary : colors.textSecondary
								}
							/>
							{repeatState === 'track' && (
								<View
									style={[styles.badge, { backgroundColor: colors.primary }]}
								>
									<Text style={styles.badgeText}>1</Text>
								</View>
							)}
						</View>
					</TouchableOpacity>
				</View>
			</View>
			<QueueModal visible={showQueue} onClose={() => setShowQueue(false)} />
		</Animated.View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		// paddingTop: 20, // Removed fixed padding
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: 20,
		marginBottom: 40,
		height: 60, // Fixed height for header
	},
	closeButton: {
		padding: 8,
	},
	headerTitle: {
		fontSize: 16,
		fontWeight: '600',
	},
	content: {
		flex: 1,
		paddingHorizontal: 24,
		alignItems: 'center',
	},
	artwork: {
		width: 300,
		height: 300,
		borderRadius: 8,
		marginBottom: 40,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.3,
		shadowRadius: 12,
	},
	trackInfo: {
		alignItems: 'center',
		marginBottom: 32,
		width: '100%',
	},
	title: {
		fontSize: 24,
		fontWeight: 'bold',
		marginBottom: 8,
		textAlign: 'center',
	},
	artist: {
		fontSize: 18,
		textAlign: 'center',
	},
	progressContainer: {
		width: '100%',
		marginBottom: 40,
	},
	slider: {
		width: '100%',
		height: 40,
	},
	timeContainer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		paddingHorizontal: 0,
	},
	timeText: {
		fontSize: 12,
		fontVariant: ['tabular-nums'],
	},
	controls: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		paddingHorizontal: 16,
	},
	playButton: {
		marginHorizontal: 20,
	},
	badge: {
		position: 'absolute',
		top: -4,
		right: -4,
		width: 14,
		height: 14,
		borderRadius: 7,
		justifyContent: 'center',
		alignItems: 'center',
	},
	badgeText: {
		color: 'white',
		fontSize: 8,
		fontWeight: 'bold',
	},
});
