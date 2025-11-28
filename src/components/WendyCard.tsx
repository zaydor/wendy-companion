import {
	View,
	Text,
	StyleSheet,
	Image,
	TouchableOpacity,
	Animated,
	Modal,
	TouchableWithoutFeedback,
	Dimensions,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useRef, useState, useEffect } from 'react';
import { Wendy } from '../features/wendy/wendyService';
import { usePlayer } from '../features/player/usePlayer';
import { useTheme } from '../features/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useFavoritesStore } from '../features/favorites/favoritesStore';
import { router } from 'expo-router';
import { Env } from '../config/env';

interface WendyCardProps {
	wendy: Wendy;
}

const SwipeableTrack = ({
	item,
	play,
	addToUserQueue,
	colors,
	onLongPress,
	isTutorialTarget,
}: any) => {
	const swipeableRef = useRef<Swipeable>(null);
	const [added, setAdded] = useState(false);
	const checkAnim = useRef(new Animated.Value(0)).current;
	const { isSongLiked, toggleSongLike } = useFavoritesStore();
	const isLiked = isSongLiked(item.track.id);

	useEffect(() => {
		Animated.timing(checkAnim, {
			toValue: added ? 1 : 0,
			duration: 100,
			useNativeDriver: true,
		}).start();
	}, [added, checkAnim]);

	const renderLeftActions = (
		progress: Animated.AnimatedInterpolation<number>,
		dragX: Animated.AnimatedInterpolation<number>
	) => {
		const trans = dragX.interpolate({
			inputRange: [0, 100],
			outputRange: [-20, 0],
			extrapolate: 'clamp',
		});

		const listOpacity = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [1, 0],
		});

		const checkOpacity = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [0, 1],
		});

		const checkScale = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [0.5, 1.2],
		});

		return (
			<View style={styles.leftAction}>
				<Animated.View
					style={[
						styles.actionContent,
						{
							transform: [{ translateX: trans }],
						},
					]}
				>
					<Animated.View style={{ position: 'absolute', opacity: listOpacity }}>
						<Ionicons name='list' size={24} color='white' />
					</Animated.View>
					<Animated.View
						style={{
							position: 'absolute',
							opacity: checkOpacity,
							transform: [{ scale: checkScale }],
						}}
					>
						<Ionicons name='checkmark-circle' size={28} color='white' />
					</Animated.View>
				</Animated.View>
			</View>
		);
	};

	const renderRightActions = (
		progress: Animated.AnimatedInterpolation<number>,
		dragX: Animated.AnimatedInterpolation<number>
	) => {
		const trans = dragX.interpolate({
			inputRange: [-100, 0],
			outputRange: [0, 20],
			extrapolate: 'clamp',
		});

		return (
			<View style={styles.rightAction}>
				<Animated.View
					style={[
						styles.actionContent,
						{
							transform: [{ translateX: trans }],
						},
					]}
				>
					<Ionicons
						name={isLiked ? 'heart-dislike' : 'heart'}
						size={24}
						color='white'
					/>
				</Animated.View>
			</View>
		);
	};

	return (
		<Swipeable
			ref={swipeableRef}
			renderLeftActions={renderLeftActions}
			renderRightActions={renderRightActions}
			friction={2}
			overshootLeft={false}
			overshootRight={false}
			containerStyle={{ borderRadius: 8 }}
			onSwipeableLeftOpen={() => {
				addToUserQueue(item.track);
				setAdded(true);
				setTimeout(() => {
					swipeableRef.current?.close();
					setTimeout(() => setAdded(false), 200);
				}, 100);
			}}
			onSwipeableRightOpen={() => {
				toggleSongLike(item.track.id);
				swipeableRef.current?.close();
			}}
		>
			<View style={{ backgroundColor: colors.cardBackground, borderRadius: 8 }}>
				<TouchableOpacity
					style={styles.track}
					onPress={() =>
						play(item.track.uri, `spotify:playlist:${Env.spotifyPlaylistId}`)
					}
					onLongPress={() => onLongPress(item)}
				>
					<Image
						source={{ uri: item.track.album.images[0]?.url }}
						style={styles.albumArt}
					/>
					<View style={styles.trackInfo}>
						<Text
							style={[styles.trackName, { color: colors.text }]}
							numberOfLines={1}
						>
							{item.track.name}
						</Text>
						<Text
							style={[styles.artistName, { color: colors.textSecondary }]}
							numberOfLines={1}
						>
							{item.track.artists.map((a: any) => a.name).join(', ')}
						</Text>
					</View>
					{isLiked && (
						<Ionicons
							name='heart'
							size={16}
							color={colors.primary}
							style={{ marginLeft: 8 }}
						/>
					)}
				</TouchableOpacity>
			</View>
		</Swipeable>
	);
};

export const WendyCard = ({ wendy }: WendyCardProps) => {
	const { colors } = useTheme();
	const { play, addToUserQueue } = usePlayer();
	const [selectedTrack, setSelectedTrack] = useState<any>(null);
	const creatorImage = wendy.creator?.images[0]?.url;
	const date = new Date(wendy.dateAdded).toLocaleDateString();
	const slideAnim = useRef(new Animated.Value(0)).current;
	const { isWendyLiked, toggleWendyLike } = useFavoritesStore();
	const isLiked = isWendyLiked(wendy.id);
	const swipeableRef = useRef<Swipeable>(null);
	const [added, setAdded] = useState(false);
	const checkAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		if (selectedTrack) {
			slideAnim.setValue(0);
			Animated.spring(slideAnim, {
				toValue: 1,
				useNativeDriver: true,
				bounciness: 5,
			}).start();
		}
	}, [selectedTrack, slideAnim]);

	useEffect(() => {
		Animated.timing(checkAnim, {
			toValue: added ? 1 : 0,
			duration: 100,
			useNativeDriver: true,
		}).start();
	}, [added, checkAnim]);

	const translateY = slideAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [Dimensions.get('window').height, 0],
	});

	const renderLeftActions = (
		progress: Animated.AnimatedInterpolation<number>,
		dragX: Animated.AnimatedInterpolation<number>
	) => {
		const trans = dragX.interpolate({
			inputRange: [0, 100],
			outputRange: [-20, 0],
			extrapolate: 'clamp',
		});

		const listOpacity = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [1, 0],
		});

		const checkOpacity = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [0, 1],
		});

		const checkScale = checkAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [0.5, 1.2],
		});

		return (
			<View style={styles.leftAction}>
				<Animated.View
					style={[
						styles.actionContent,
						{
							transform: [{ translateX: trans }],
						},
					]}
				>
					<Animated.View style={{ position: 'absolute', opacity: listOpacity }}>
						<Ionicons name='list' size={24} color='white' />
					</Animated.View>
					<Animated.View
						style={{
							position: 'absolute',
							opacity: checkOpacity,
							transform: [{ scale: checkScale }],
						}}
					>
						<Ionicons name='checkmark-circle' size={28} color='white' />
					</Animated.View>
				</Animated.View>
			</View>
		);
	};

	const renderRightActions = (
		progress: Animated.AnimatedInterpolation<number>,
		dragX: Animated.AnimatedInterpolation<number>
	) => {
		const trans = dragX.interpolate({
			inputRange: [-100, 0],
			outputRange: [0, 20],
			extrapolate: 'clamp',
		});

		return (
			<View style={styles.rightAction}>
				<Animated.View
					style={[
						styles.actionContent,
						{
							transform: [{ translateX: trans }],
						},
					]}
				>
					<Ionicons
						name={isLiked ? 'heart-dislike' : 'heart'}
						size={24}
						color='white'
					/>
				</Animated.View>
			</View>
		);
	};

	return (
		<>
			<Swipeable
				ref={swipeableRef}
				renderLeftActions={renderLeftActions}
				renderRightActions={renderRightActions}
				friction={2}
				overshootLeft={false}
				overshootRight={false}
				onSwipeableLeftOpen={() => {
					wendy.tracks.forEach((t) => addToUserQueue(t.track));
					setAdded(true);
					setTimeout(() => {
						swipeableRef.current?.close();
						setTimeout(() => setAdded(false), 200);
					}, 100);
				}}
				onSwipeableRightOpen={() => {
					toggleWendyLike(wendy.id);
					swipeableRef.current?.close();
				}}
			>
				<View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
					<View style={styles.header}>
						<TouchableOpacity
							style={{ flexDirection: 'row', flex: 1, alignItems: 'center' }}
							onPress={() => {
								if (wendy.creator?.id) {
									router.push(`/user/${wendy.creator.id}`);
								}
							}}
						>
							{creatorImage && (
								<Image source={{ uri: creatorImage }} style={styles.avatar} />
							)}
							<View style={{ flex: 1 }}>
								<Text style={[styles.creator, { color: colors.text }]}>
									{wendy.creator?.display_name || 'Unknown'}
								</Text>
								<Text style={[styles.date, { color: colors.textSecondary }]}>
									{date}
								</Text>
							</View>
						</TouchableOpacity>
						{isLiked && (
							<Ionicons
								name='heart'
								size={24}
								color={colors.primary}
								style={{ marginRight: 8 }}
							/>
						)}
					</View>
					<View style={styles.tracks}>
						{wendy.tracks.map((item, index) => (
							<SwipeableTrack
								key={item.track.id + index}
								item={item}
								play={play}
								addToUserQueue={addToUserQueue}
								colors={colors}
								onLongPress={setSelectedTrack}
							/>
						))}
					</View>
				</View>
			</Swipeable>

			<Modal
				visible={!!selectedTrack}
				transparent
				animationType='fade'
				onRequestClose={() => setSelectedTrack(null)}
			>
				<TouchableWithoutFeedback onPress={() => setSelectedTrack(null)}>
					<View style={styles.modalOverlay}>
						<TouchableWithoutFeedback>
							<Animated.View
								style={[
									styles.modalContent,
									{
										backgroundColor: colors.cardBackground,
										transform: [{ translateY }],
									},
								]}
							>
								{selectedTrack && (
									<>
										<Text style={[styles.modalTitle, { color: colors.text }]}>
											{selectedTrack.track.name}
										</Text>
										<Text
											style={[
												styles.modalArtist,
												{ color: colors.textSecondary },
											]}
										>
											{selectedTrack.track.artists
												.map((a: any) => a.name)
												.join(', ')}
										</Text>

										<TouchableOpacity
											style={styles.modalOption}
											onPress={() => {
												addToUserQueue(selectedTrack.track);
												setSelectedTrack(null);
											}}
										>
											<Ionicons
												name='list'
												size={24}
												color={colors.text}
												style={{ marginRight: 12 }}
											/>
											<Text
												style={[styles.modalOptionText, { color: colors.text }]}
											>
												Add to Queue
											</Text>
										</TouchableOpacity>
									</>
								)}
							</Animated.View>
						</TouchableWithoutFeedback>
					</View>
				</TouchableWithoutFeedback>
			</Modal>
		</>
	);
};

const styles = StyleSheet.create({
	card: {
		borderRadius: 12,
		padding: 16,
		marginBottom: 16,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 3,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 12,
	},
	avatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		marginRight: 12,
	},
	creator: {
		fontSize: 16,
		fontWeight: 'bold',
	},
	date: {
		fontSize: 12,
	},
	tracks: {
		gap: 12,
	},
	track: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	albumArt: {
		width: 48,
		height: 48,
		borderRadius: 4,
		marginRight: 12,
	},
	trackInfo: {
		flex: 1,
	},
	trackName: {
		fontSize: 14,
		fontWeight: '500',
		marginBottom: 4,
	},
	artistName: {
		fontSize: 12,
	},
	leftAction: {
		width: 120,
		justifyContent: 'center',
		alignItems: 'flex-start',
		paddingLeft: 20,
		borderRadius: 8,
	},
	rightAction: {
		width: 120,
		justifyContent: 'center',
		alignItems: 'flex-end',
		paddingRight: 20,
		borderRadius: 8,
	},
	actionContent: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	actionText: {
		color: 'white',
		fontWeight: '600',
		marginLeft: 8,
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		justifyContent: 'flex-end',
	},
	modalContent: {
		width: '100%',
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		padding: 20,
		paddingBottom: 40,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: -2 },
		shadowOpacity: 0.25,
		shadowRadius: 4,
		elevation: 5,
	},
	modalTitle: {
		fontSize: 18,
		fontWeight: 'bold',
		marginBottom: 4,
		textAlign: 'center',
	},
	modalArtist: {
		fontSize: 14,
		marginBottom: 24,
		textAlign: 'center',
	},
	modalOption: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 12,
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: '#ccc',
	},
	modalOptionText: {
		fontSize: 16,
		fontWeight: '500',
	},
});
