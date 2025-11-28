import React, { useRef } from 'react';
import {
	View,
	Text,
	Image,
	TouchableOpacity,
	Animated,
	StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';
import {
	ScaleDecorator,
	RenderItemParams,
} from 'react-native-draggable-flatlist';
import { Env } from '../config/env';
import { useRouter } from 'expo-router';

interface SongItemProps extends RenderItemParams<any> {
	colors: any;
	addToUserQueue: (track: any) => void;
	toggleSongLike: (id: string) => void;
	setUnlikedHistory: React.Dispatch<
		React.SetStateAction<{ type: 'song' | 'wendy'; id: string }[]>
	>;
	play: (uri: string, contextUri: string) => void;
	isSharing: boolean;
}

interface WendyItemProps extends RenderItemParams<any> {
	colors: any;
	addToUserQueue: (track: any) => void;
	toggleWendyLike: (id: string) => void;
	setUnlikedHistory: React.Dispatch<
		React.SetStateAction<{ type: 'song' | 'wendy'; id: string }[]>
	>;
	play: (uri: string, contextUri: string) => void;
	isSharing: boolean;
}

export const renderLeftActions = (
	progress: Animated.AnimatedInterpolation<number>,
	dragX: Animated.AnimatedInterpolation<number>,
	onPress: () => void,
	borderRadius: number
) => {
	const trans = dragX.interpolate({
		inputRange: [0, 100],
		outputRange: [-20, 0],
		extrapolate: 'clamp',
	});

	return (
		<View
			style={{
				width: 60,
				justifyContent: 'center',
				alignItems: 'center',
				borderTopLeftRadius: borderRadius,
				borderBottomLeftRadius: borderRadius,
			}}
		>
			<Animated.View
				style={{
					transform: [{ translateX: trans }],
				}}
			>
				<Ionicons name='list' size={24} color='white' />
			</Animated.View>
		</View>
	);
};

export const renderRightActions = (
	progress: Animated.AnimatedInterpolation<number>,
	dragX: Animated.AnimatedInterpolation<number>,
	onPress: () => void,
	borderRadius: number
) => {
	const trans = dragX.interpolate({
		inputRange: [-100, 0],
		outputRange: [0, 20],
		extrapolate: 'clamp',
	});

	return (
		<View
			style={{
				width: 60,
				justifyContent: 'center',
				alignItems: 'center',
				borderTopRightRadius: borderRadius,
				borderBottomRightRadius: borderRadius,
			}}
		>
			<Animated.View
				style={{
					transform: [{ translateX: trans }],
				}}
			>
				<Ionicons name='heart-dislike' size={24} color='white' />
			</Animated.View>
		</View>
	);
};

export const SongItem = ({
	item,
	drag,
	isActive,
	getIndex,
	colors,
	addToUserQueue,
	toggleSongLike,
	setUnlikedHistory,
	play,
	isSharing,
}: SongItemProps) => {
	const index = getIndex();
	const rank = index !== undefined ? index + 1 : null;
	const isTop4 = rank && rank <= 4;
	const swipeableRef = useRef<Swipeable>(null);

	return (
		<ScaleDecorator>
			<View style={{ marginBottom: 8 }}>
				<Swipeable
					ref={swipeableRef}
					renderLeftActions={(p, d) =>
						renderLeftActions(
							p,
							d,
							() => {
								addToUserQueue(item.track);
								swipeableRef.current?.close();
							},
							8
						)
					}
					renderRightActions={(p, d) =>
						renderRightActions(
							p,
							d,
							() => {
								toggleSongLike(item.track.id);
								setUnlikedHistory((prev) => [
									...prev,
									{ type: 'song', id: item.track.id },
								]);
								swipeableRef.current?.close();
							},
							8
						)
					}
					onSwipeableLeftOpen={() => {
						addToUserQueue(item.track);
						swipeableRef.current?.close();
					}}
					onSwipeableRightOpen={() => {
						toggleSongLike(item.track.id);
						setUnlikedHistory((prev) => [
							...prev,
							{ type: 'song', id: item.track.id },
						]);
						swipeableRef.current?.close();
					}}
				>
					<TouchableOpacity
						onLongPress={drag}
						disabled={isActive}
						style={[
							styles.item,
							{
								backgroundColor: isActive
									? colors.primary
									: colors.cardBackground,
								marginBottom: 0,
							},
						]}
						onPress={() =>
							play(item.track.uri, `spotify:playlist:${Env.spotifyPlaylistId}`)
						}
					>
						<View
							style={[
								styles.rankBadge,
								{
									backgroundColor: isTop4
										? rank === 1
											? '#FFD700'
											: colors.primary
										: 'transparent',
									borderWidth: isTop4 ? 0 : 1,
									borderColor: colors.textSecondary,
								},
							]}
						>
							<Text
								style={[
									styles.rankText,
									!isTop4 && { color: colors.textSecondary, fontSize: 10 },
								]}
							>
								{isTop4 ? rank : 'HM'}
							</Text>
						</View>
						<Image
							source={{ uri: item.track.album.images[0]?.url }}
							style={styles.art}
						/>
						<View style={{ flex: 1 }}>
							<Text
								style={[styles.text, { color: colors.text }]}
								numberOfLines={1}
							>
								{item.track.name}
							</Text>
							<Text style={[styles.subtext, { color: colors.textSecondary }]}>
								{item.track.artists.map((a: any) => a.name).join(', ')}
							</Text>
						</View>
						{!isSharing && (
							<Ionicons name='menu' size={24} color={colors.textSecondary} />
						)}
					</TouchableOpacity>
				</Swipeable>
			</View>
		</ScaleDecorator>
	);
};

export const WendyItem = ({
	item,
	drag,
	isActive,
	getIndex,
	colors,
	addToUserQueue,
	toggleWendyLike,
	setUnlikedHistory,
	play,
	isSharing,
}: WendyItemProps) => {
	const index = getIndex();
	const rank = index !== undefined ? index + 1 : null;
	const isTop1 = rank === 1;
	const swipeableRef = useRef<Swipeable>(null);
	const router = useRouter();

	return (
		<ScaleDecorator>
			<View style={{ marginBottom: 12 }}>
				<Swipeable
					ref={swipeableRef}
					renderLeftActions={(p, d) =>
						renderLeftActions(
							p,
							d,
							() => {
								item.tracks.forEach((t: any) => addToUserQueue(t.track));
								swipeableRef.current?.close();
							},
							12
						)
					}
					renderRightActions={(p, d) =>
						renderRightActions(
							p,
							d,
							() => {
								toggleWendyLike(item.id);
								setUnlikedHistory((prev) => [
									...prev,
									{ type: 'wendy', id: item.id },
								]);
								swipeableRef.current?.close();
							},
							12
						)
					}
					onSwipeableLeftOpen={() => {
						item.tracks.forEach((t: any) => addToUserQueue(t.track));
						swipeableRef.current?.close();
					}}
					onSwipeableRightOpen={() => {
						toggleWendyLike(item.id);
						setUnlikedHistory((prev) => [
							...prev,
							{ type: 'wendy', id: item.id },
						]);
						swipeableRef.current?.close();
					}}
				>
					<TouchableOpacity
						onLongPress={drag}
						disabled={isActive}
						activeOpacity={1}
						style={[
							styles.wendyCard,
							{
								backgroundColor: isActive
									? colors.primary
									: colors.cardBackground,
								borderColor: isTop1 ? '#FFD700' : 'transparent',
								borderWidth: isTop1 ? 2 : 0,
								marginBottom: 0,
							},
						]}
					>
						{/* Header */}
						<View style={styles.wendyHeader}>
							<TouchableOpacity
								style={{
									flexDirection: 'row',
									flex: 1,
									alignItems: 'center',
								}}
								onPress={() => {
									if (item.creator?.id) {
										router.push(`/user/${item.creator.id}`);
									}
								}}
							>
								{item.creator?.images[0]?.url && (
									<Image
										source={{ uri: item.creator.images[0].url }}
										style={styles.avatar}
									/>
								)}
								<View style={{ flex: 1 }}>
									<Text
										style={[styles.text, { color: colors.text }]}
										numberOfLines={1}
									>
										{item.creator?.display_name}&apos;s Wendy
									</Text>
									<Text
										style={[styles.subtext, { color: colors.textSecondary }]}
									>
										{new Date(item.dateAdded).toLocaleDateString()}
									</Text>
								</View>
							</TouchableOpacity>
							{isTop1 ? (
								<Ionicons name='trophy' size={24} color='#FFD700' />
							) : (
								<View
									style={{
										width: 32,
										height: 32,
										justifyContent: 'center',
										alignItems: 'center',
									}}
								>
									<Text
										style={{
											color: colors.textSecondary,
											fontWeight: 'bold',
											fontSize: 14,
										}}
									>
										HM
									</Text>
								</View>
							)}
							{!isSharing && (
								<Ionicons
									name='menu'
									size={24}
									color={colors.textSecondary}
									style={{ marginLeft: 8 }}
								/>
							)}
						</View>

						{/* Tracks */}
						<View style={styles.wendyTracks}>
							{item.tracks.map((t: any, i: number) => (
								<TouchableOpacity
									key={i}
									style={styles.wendyTrackRow}
									onPress={() =>
										play(
											t.track.uri,
											`spotify:playlist:${Env.spotifyPlaylistId}`
										)
									}
								>
									<Image
										source={{ uri: t.track.album.images[0]?.url }}
										style={styles.smallArt}
									/>
									<View style={{ flex: 1 }}>
										<Text
											style={[styles.smallText, { color: colors.text }]}
											numberOfLines={1}
										>
											{t.track.name}
										</Text>
										<Text
											style={[styles.tinyText, { color: colors.textSecondary }]}
											numberOfLines={1}
										>
											{t.track.artists.map((a: any) => a.name).join(', ')}
										</Text>
									</View>
								</TouchableOpacity>
							))}
						</View>
					</TouchableOpacity>
				</Swipeable>
			</View>
		</ScaleDecorator>
	);
};

const styles = StyleSheet.create({
	item: {
		flexDirection: 'row',
		alignItems: 'center',
		padding: 8,
		marginBottom: 8,
		borderRadius: 8,
		height: 68,
	},
	art: {
		width: 48,
		height: 48,
		borderRadius: 4,
		marginRight: 12,
	},
	text: {
		fontWeight: '600',
		fontSize: 14,
	},
	subtext: {
		fontSize: 12,
	},
	rankBadge: {
		width: 24,
		height: 24,
		borderRadius: 12,
		justifyContent: 'center',
		alignItems: 'center',
		marginRight: 12,
	},
	rankText: {
		color: 'white',
		fontWeight: 'bold',
		fontSize: 12,
	},
	wendyCard: {
		padding: 12,
		marginBottom: 12,
		borderRadius: 12,
	},
	wendyHeader: {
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
	wendyTracks: {
		gap: 8,
	},
	wendyTrackRow: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	smallArt: {
		width: 32,
		height: 32,
		borderRadius: 4,
		marginRight: 8,
	},
	smallText: {
		fontSize: 12,
		fontWeight: '500',
	},
	tinyText: {
		fontSize: 10,
	},
});
