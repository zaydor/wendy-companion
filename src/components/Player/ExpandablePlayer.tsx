import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	Image,
	Animated,
} from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { usePlayer } from '../../features/player/usePlayer';
import { useTheme } from '../../features/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { FullPlayer } from './FullPlayer';
import { DeviceModal } from './DeviceModal';
import { LAYOUT } from '../../config/layout';

const { MINI_PLAYER_HEIGHT } = LAYOUT;

interface ExpandablePlayerProps {
	translateY: Animated.Value;
	collapsedY: number;
}

export const ExpandablePlayer = ({
	translateY: _translateY,
	collapsedY: COLLAPSED_Y,
}: ExpandablePlayerProps) => {
	const {
		currentTrack,
		isPlaying,
		play,
		pause,
		activeDevice,
		devices,
		transfer,
	} = usePlayer(true);
	const { colors } = useTheme();
	const [showDevices, setShowDevices] = useState(false);
	const [isExpanded, setIsExpanded] = useState(false);

	const _lastOffset = useRef(COLLAPSED_Y);

	useEffect(() => {
		// Only update offset if we are currently collapsed (not at 0)
		// This prevents jumping if layout changes while expanded
		if (_lastOffset.current !== 0) {
			_translateY.setOffset(0);
			_translateY.setValue(COLLAPSED_Y);
			_lastOffset.current = COLLAPSED_Y;
		}
	}, [COLLAPSED_Y, _translateY]);

	const handlePanStart = useCallback(() => {
		_translateY.stopAnimation();
		_translateY.setOffset(_lastOffset.current);
		_translateY.setValue(0);
	}, [_translateY]);

	const handlePanUpdate = useCallback(
		(translationY: number) => {
			_translateY.setValue(translationY);
		},
		[_translateY]
	);

	const handlePanEnd = useCallback(
		(translationY: number, velocityY: number) => {
			const currentY = _lastOffset.current + translationY;
			let targetY = COLLAPSED_Y;

			// If expanded (at top) and dragging down
			if (_lastOffset.current === 0) {
				// Collapse if dragged down significantly OR flicked down
				if (currentY > 100 || velocityY > 500) {
					targetY = COLLAPSED_Y;
				} else {
					targetY = 0; // Stay expanded
				}
			}
			// If collapsed (at bottom) and dragging up
			else {
				// Expand if dragged up significantly OR flicked up
				if (currentY < COLLAPSED_Y - 100 || velocityY < -500) {
					targetY = 0;
				} else {
					targetY = COLLAPSED_Y; // Stay collapsed
				}
			}

			setIsExpanded(targetY === 0);

			// Flatten offset so we can animate to absolute coordinates
			_translateY.flattenOffset();

			Animated.spring(_translateY, {
				toValue: targetY,
				useNativeDriver: true,
				bounciness: 0,
			}).start(() => {
				_lastOffset.current = targetY;
			});
		},
		[_translateY, COLLAPSED_Y]
	);

	const pan = useMemo(
		() =>
			Gesture.Pan()
				.enabled(!!currentTrack)
				.onStart(() => {
					runOnJS(handlePanStart)();
				})
				.onUpdate((e) => {
					runOnJS(handlePanUpdate)(e.translationY);
				})
				.onEnd((e) => {
					runOnJS(handlePanEnd)(e.translationY, e.velocityY);
				}),
		[currentTrack, handlePanStart, handlePanUpdate, handlePanEnd]
	);

	const collapse = () => {
		setIsExpanded(false);
		// Ensure we are in absolute mode for the animation
		_translateY.flattenOffset();
		Animated.spring(_translateY, {
			toValue: COLLAPSED_Y,
			useNativeDriver: true,
			bounciness: 0,
		}).start(() => {
			_lastOffset.current = COLLAPSED_Y;
		});
	};

	const expand = () => {
		setIsExpanded(true);
		// Ensure we are in absolute mode for the animation
		_translateY.flattenOffset();
		Animated.spring(_translateY, {
			toValue: 0,
			useNativeDriver: true,
			bounciness: 0,
		}).start(() => {
			_lastOffset.current = 0;
		});
	};

	const clampedTranslateY = _translateY.interpolate({
		inputRange: [0, COLLAPSED_Y],
		outputRange: [0, COLLAPSED_Y],
		extrapolate: 'clamp',
	});

	const miniPlayerContentOpacity = _translateY.interpolate({
		inputRange: [COLLAPSED_Y - 50, COLLAPSED_Y],
		outputRange: [0, 1],
		extrapolate: 'clamp',
	});

	// Keep background opaque during transition to match bottom cover
	// This prevents the "different shade" visual bug
	const miniPlayerBackgroundOpacity = _translateY.interpolate({
		inputRange: [0, COLLAPSED_Y],
		outputRange: [1, 1],
		extrapolate: 'clamp',
	});

	const fullPlayerOpacity = _translateY.interpolate({
		inputRange: [0, COLLAPSED_Y - 100],
		outputRange: [1, 0],
		extrapolate: 'clamp',
	});

	const bottomCoverOpacity = _translateY.interpolate({
		inputRange: [COLLAPSED_Y - 1, COLLAPSED_Y],
		outputRange: [1, 0],
		extrapolate: 'clamp',
	});

	return (
		<>
			<GestureDetector gesture={pan}>
				<Animated.View
					style={[
						styles.container,
						{
							// backgroundColor: colors.background, // Removed to allow transparency
							transform: [{ translateY: clampedTranslateY }],
						},
					]}
					pointerEvents='box-none'
				>
					{/* Mini Player Background (Only covers miniplayer height) */}
					<Animated.View
						style={[
							{
								position: 'absolute',
								top: 0,
								left: 0,
								right: 0,
								height: MINI_PLAYER_HEIGHT,
								backgroundColor: colors.cardBackground,
								opacity: miniPlayerBackgroundOpacity,
								borderTopWidth: 1,
								borderTopColor: colors.border,
							},
						]}
						pointerEvents='auto'
					/>

					{/* Bottom Cover (Covers tab bar when dragging) */}
					<Animated.View
						style={[
							{
								position: 'absolute',
								top: MINI_PLAYER_HEIGHT,
								left: 0,
								right: 0,
								bottom: 0,
								backgroundColor: colors.cardBackground,
								opacity: bottomCoverOpacity,
							},
						]}
						pointerEvents='none'
					/>

					{/* Full Player */}
					{currentTrack && (
						<Animated.View
							style={{ flex: 1, opacity: fullPlayerOpacity }}
							pointerEvents={isExpanded ? 'auto' : 'none'}
						>
							<FullPlayer onClose={collapse} />
						</Animated.View>
					)}

					{/* Mini Player Content Overlay */}
					<Animated.View
						style={[
							styles.miniPlayer,
							{
								opacity: miniPlayerContentOpacity,
							},
						]}
						pointerEvents={isExpanded ? 'none' : 'auto'}
					>
						{currentTrack ? (
							<TouchableOpacity
								style={styles.miniPlayerContent}
								onPress={expand}
								activeOpacity={0.9}
							>
								<Image
									source={{ uri: currentTrack.album.images[0]?.url }}
									style={styles.art}
								/>
								<View style={styles.info}>
									<Text
										style={[styles.title, { color: colors.text }]}
										numberOfLines={1}
									>
										{currentTrack.name}
									</Text>
									<Text
										style={[styles.artist, { color: colors.textSecondary }]}
										numberOfLines={1}
									>
										{currentTrack.artists.map((a) => a.name).join(', ')}
									</Text>
									<TouchableOpacity
										style={styles.deviceInfo}
										onPress={() => setShowDevices(true)}
									>
										<Ionicons
											name={
												activeDevice?.type === 'Smartphone'
													? 'phone-portrait-outline'
													: 'laptop-outline'
											}
											size={12}
											color={colors.primary}
										/>
										<Text
											style={[styles.deviceName, { color: colors.primary }]}
										>
											{activeDevice?.name || 'Connect a device'}
										</Text>
									</TouchableOpacity>
								</View>

								<TouchableOpacity
									onPress={() => (isPlaying ? pause() : play())}
								>
									<Ionicons
										name={isPlaying ? 'pause-circle' : 'play-circle'}
										size={48}
										color={colors.text}
									/>
								</TouchableOpacity>
							</TouchableOpacity>
						) : (
							<TouchableOpacity
								style={styles.miniPlayerContent}
								onPress={() => setShowDevices(true)}
								activeOpacity={0.7}
							>
								<View
									style={[
										styles.art,
										{
											backgroundColor: colors.border,
											alignItems: 'center',
											justifyContent: 'center',
										},
									]}
								>
									<Ionicons
										name='musical-note'
										size={24}
										color={colors.textSecondary}
									/>
								</View>
								<View style={styles.info}>
									<Text
										style={[styles.title, { color: colors.text }]}
										numberOfLines={1}
									>
										Not Playing
									</Text>
									<View style={styles.deviceInfo}>
										<Ionicons
											name='laptop-outline'
											size={12}
											color={colors.primary}
										/>
										<Text
											style={[styles.deviceName, { color: colors.primary }]}
										>
											{activeDevice?.name || 'Tap to connect a device'}
										</Text>
									</View>
								</View>
							</TouchableOpacity>
						)}
					</Animated.View>
				</Animated.View>
			</GestureDetector>

			<DeviceModal
				visible={showDevices}
				onClose={() => setShowDevices(false)}
				devices={devices}
				onSelect={transfer}
				activeId={activeDevice?.id}
				colors={colors}
			/>
		</>
	);
};

const styles = StyleSheet.create({
	container: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		height: '100%',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: -2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 5,
	},
	miniPlayer: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		height: MINI_PLAYER_HEIGHT,
	},
	miniPlayerContent: {
		flexDirection: 'row',
		alignItems: 'center',
		padding: 12,
		height: '100%',
	},
	art: {
		width: 44,
		height: 44,
		borderRadius: 4,
	},
	info: {
		flex: 1,
		marginLeft: 12,
		justifyContent: 'center',
	},
	title: {
		fontSize: 14,
		fontWeight: '600',
	},
	artist: {
		fontSize: 12,
	},
	deviceInfo: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: 2,
		gap: 4,
	},
	deviceName: {
		fontSize: 10,
		fontWeight: '500',
	},
});
