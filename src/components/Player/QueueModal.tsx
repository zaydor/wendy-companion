import { View, Text, StyleSheet, Modal, Image } from 'react-native';
import {
	TouchableOpacity,
	GestureHandlerRootView,
} from 'react-native-gesture-handler';
import DraggableFlatList, {
	ScaleDecorator,
	RenderItemParams,
} from 'react-native-draggable-flatlist';
import { usePlayer } from '../../features/player/usePlayer';
import { useTheme } from '../../features/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { SpotifyTrack } from '../../features/spotify/spotifyService';
import { QueueItem } from '../../features/player/playerStore';
import { useCallback } from 'react';

interface QueueModalProps {
	visible: boolean;
	onClose: () => void;
}

export const QueueModal = ({ visible, onClose }: QueueModalProps) => {
	const {
		userQueue,
		backgroundQueue,
		currentTrack,
		removeFromUserQueue,
		clearUserQueue,
		setUserQueue,
	} = usePlayer();
	const { colors } = useTheme();

	const renderUserTrack = useCallback(
		({ item, drag, isActive }: RenderItemParams<QueueItem>) => (
			<ScaleDecorator>
				<TouchableOpacity
					activeOpacity={1}
					disabled={isActive}
					style={[
						styles.trackItem,
						{ backgroundColor: isActive ? colors.cardBackground : undefined },
					]}
				>
					<TouchableOpacity
						onPress={() => removeFromUserQueue(item.uniqueId)}
						style={styles.removeButton}
					>
						<Ionicons
							name='remove-circle-outline'
							size={24}
							color={'#FF3B30'}
						/>
					</TouchableOpacity>
					<Image
						source={{ uri: item.album.images[0]?.url }}
						style={styles.artwork}
					/>
					<View style={styles.trackInfo}>
						<Text
							style={[styles.trackName, { color: colors.text }]}
							numberOfLines={1}
						>
							{item.name}
						</Text>
						<Text
							style={[styles.artistName, { color: colors.textSecondary }]}
							numberOfLines={1}
						>
							{item.artists.map((a: any) => a.name).join(', ')}
						</Text>
					</View>
					<TouchableOpacity onPressIn={drag} style={styles.dragHandle}>
						<Ionicons
							name='reorder-three'
							size={24}
							color={colors.textSecondary}
						/>
					</TouchableOpacity>
				</TouchableOpacity>
			</ScaleDecorator>
		),
		[colors, removeFromUserQueue]
	);

	const renderBackgroundTrack = (item: SpotifyTrack) => (
		<View key={item.id} style={styles.trackItem}>
			<View style={{ width: 32, marginRight: 12 }} />
			<Image
				source={{ uri: item.album.images[0]?.url }}
				style={styles.artwork}
			/>
			<View style={styles.trackInfo}>
				<Text
					style={[styles.trackName, { color: colors.text }]}
					numberOfLines={1}
				>
					{item.name}
				</Text>
				<Text
					style={[styles.artistName, { color: colors.textSecondary }]}
					numberOfLines={1}
				>
					{item.artists.map((a: any) => a.name).join(', ')}
				</Text>
			</View>
		</View>
	);

	return (
		<Modal
			visible={visible}
			animationType='slide'
			presentationStyle='pageSheet'
			onRequestClose={onClose}
		>
			<GestureHandlerRootView style={{ flex: 1 }}>
				<View
					style={[styles.container, { backgroundColor: colors.background }]}
				>
					<View style={styles.header}>
						<TouchableOpacity onPress={onClose} style={styles.closeButton}>
							<Ionicons name='chevron-down' size={32} color={colors.text} />
						</TouchableOpacity>
						<Text style={[styles.headerTitle, { color: colors.text }]}>
							Queue
						</Text>
						<View style={{ width: 32 }} />
					</View>

					<View style={styles.content}>
						<DraggableFlatList
							data={userQueue}
							onDragEnd={({ data }) => setUserQueue(data)}
							keyExtractor={(item) => item.uniqueId}
							renderItem={renderUserTrack}
							ListHeaderComponent={
								<>
									<Text style={[styles.sectionTitle, { color: colors.text }]}>
										Now Playing
									</Text>
									{currentTrack && (
										<View style={styles.trackItem}>
											<View style={{ width: 32, marginRight: 12 }} />
											<Image
												source={{ uri: currentTrack.album.images[0]?.url }}
												style={styles.artwork}
											/>
											<View style={styles.trackInfo}>
												<Text
													style={[styles.trackName, { color: colors.primary }]}
													numberOfLines={1}
												>
													{currentTrack.name}
												</Text>
												<Text
													style={[
														styles.artistName,
														{ color: colors.textSecondary },
													]}
													numberOfLines={1}
												>
													{currentTrack.artists
														.map((a: any) => a.name)
														.join(', ')}
												</Text>
											</View>
											<Ionicons
												name='volume-high'
												size={24}
												color={colors.primary}
											/>
										</View>
									)}
									{userQueue.length > 0 && (
										<View style={styles.sectionHeaderRow}>
											<Text
												style={[
													styles.sectionTitle,
													{
														color: colors.text,
														marginTop: 24,
														marginBottom: 12,
													},
												]}
											>
												Next Up
											</Text>
											<TouchableOpacity onPress={clearUserQueue}>
												<Text
													style={{
														color: colors.primary,
														fontWeight: '600',
														marginTop: 12,
													}}
												>
													Clear Queue
												</Text>
											</TouchableOpacity>
										</View>
									)}
								</>
							}
							ListFooterComponent={
								<>
									{backgroundQueue.length > 0 && (
										<>
											<Text
												style={[
													styles.sectionTitle,
													{
														color: colors.text,
														marginTop: 24,
														marginBottom: 12,
													},
												]}
											>
												Next From Wendy
											</Text>
											{backgroundQueue.map(renderBackgroundTrack)}
										</>
									)}
									<View style={{ height: 40 }} />
								</>
							}
						/>
					</View>
				</View>
			</GestureHandlerRootView>
		</Modal>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 20,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: 20,
		marginBottom: 20,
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
		paddingHorizontal: 20,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: 'bold',
		marginBottom: 12,
	},
	sectionHeaderRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	trackItem: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 16,
		backgroundColor: 'transparent',
	},
	artwork: {
		width: 48,
		height: 48,
		borderRadius: 4,
		marginRight: 12,
	},
	trackInfo: {
		flex: 1,
		marginRight: 12,
	},
	trackName: {
		fontSize: 16,
		fontWeight: '500',
		marginBottom: 4,
	},
	artistName: {
		fontSize: 14,
	},
	removeButton: {
		padding: 4,
		marginRight: 8,
	},
	dragHandle: {
		padding: 8,
	},
});
