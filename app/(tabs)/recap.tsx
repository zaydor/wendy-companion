import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	ScrollView,
	Alert,
} from 'react-native';
import { useState, useMemo, useRef, useEffect } from 'react';
import { useTheme } from '../../src/features/theme/useTheme';
import { useWendyStore } from '../../src/features/wendy/wendyStore';
import { useFavoritesStore } from '../../src/features/favorites/favoritesStore';
import { Ionicons } from '@expo/vector-icons';
import {
	NestableScrollContainer,
	NestableDraggableFlatList,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import { usePlayer } from '../../src/features/player/usePlayer';
import { router } from 'expo-router';
import {
	SongItem,
	WendyItem,
	renderLeftActions,
	renderRightActions,
} from '../../src/components/RecapItems';

export default function RecapScreen() {
	const { colors } = useTheme();
	const { wendies } = useWendyStore();
	const {
		likedSongIds,
		likedWendyIds,
		toggleSongLike,
		toggleWendyLike,
		addSongLikes,
		addWendyLikes,
	} = useFavoritesStore();
	const { play, addToUserQueue } = usePlayer();
	const viewShotRef = useRef(null);

	const [selectedYear, setSelectedYear] = useState<string>(
		new Date().getFullYear().toString()
	);

	// Helper to get full objects from IDs
	const likedSongs = useMemo(() => {
		const allTracks = wendies.flatMap((w) => w.tracks);
		return allTracks.filter((t) => likedSongIds.includes(t.track.id));
	}, [wendies, likedSongIds]);

	const likedWendiesList = useMemo(() => {
		return wendies.filter((w) => likedWendyIds.includes(w.id));
	}, [wendies, likedWendyIds]);

	// Available years
	const years = useMemo(() => {
		const y = new Set<string>();
		wendies.forEach((w) =>
			y.add(new Date(w.dateAdded).getFullYear().toString())
		);
		return Array.from(y).sort().reverse();
	}, [wendies]);

	// Filter by year
	const yearSongs = useMemo(
		() =>
			likedSongs.filter(
				(s) => new Date(s.added_at).getFullYear().toString() === selectedYear
			),
		[likedSongs, selectedYear]
	);

	const yearWendies = useMemo(
		() =>
			likedWendiesList.filter(
				(w) => new Date(w.dateAdded).getFullYear().toString() === selectedYear
			),
		[likedWendiesList, selectedYear]
	);

	// Categorize
	// Note: Matching "FijiJoe" and "zay" loosely
	const [fijiSongs, setFijiSongs] = useState<any[]>([]);
	const [zaySongs, setZaySongs] = useState<any[]>([]);
	const [fijiWendies, setFijiWendies] = useState<any[]>([]);
	const [zayWendies, setZayWendies] = useState<any[]>([]);

	// Initialize lists when year changes
	useEffect(() => {
		// Build a map of UserID -> DisplayName from Wendies
		const userMap: Record<string, string> = {};
		wendies.forEach((w) => {
			if (w.creator) {
				userMap[w.creator.id] = w.creator.display_name;
			}
		});

		const filterByCreator = (
			items: any[],
			namePart: string,
			isWendy: boolean
		) => {
			return items.filter((item) => {
				const creatorId = isWendy ? item.creator?.id : item.added_by.id;
				const displayName = userMap[creatorId] || '';
				return displayName.toLowerCase().includes(namePart.toLowerCase());
			});
		};

		setFijiSongs(filterByCreator(yearSongs, 'fiji', false));
		setZaySongs(filterByCreator(yearSongs, 'zay', false));
		setFijiWendies(filterByCreator(yearWendies, 'fiji', true));
		setZayWendies(filterByCreator(yearWendies, 'zay', true));
	}, [yearSongs, yearWendies, wendies]);

	const handleExport = async () => {
		try {
			const data = {
				year: selectedYear,
				songs: yearSongs.map((s) => s.track.id),
				wendies: yearWendies.map((w) => w.id),
			};

			const fileUri =
				(FileSystem.cacheDirectory || FileSystem.documentDirectory) +
				`wendy_likes_${selectedYear}.json`;
			await FileSystem.writeAsStringAsync(
				fileUri,
				JSON.stringify(data, null, 2)
			);

			if (await Sharing.isAvailableAsync()) {
				await Sharing.shareAsync(fileUri);
			} else {
				Alert.alert('Error', 'Sharing is not available on this device');
			}
		} catch (error) {
			console.error(error);
			Alert.alert('Error', 'Failed to export likes');
		}
	};

	const handleImport = async () => {
		try {
			const result = await DocumentPicker.getDocumentAsync({
				type: 'application/json',
				copyToCacheDirectory: true,
			});

			if (result.canceled) return;

			const fileUri = result.assets[0].uri;
			const content = await FileSystem.readAsStringAsync(fileUri);
			const data = JSON.parse(content);

			if (!data.songs || !data.wendies) {
				Alert.alert('Error', 'Invalid file format');
				return;
			}

			addSongLikes(data.songs);
			addWendyLikes(data.wendies);

			Alert.alert(
				'Success',
				`Imported likes for ${data.year || 'unknown year'}`
			);
		} catch (error) {
			console.error(error);
			Alert.alert('Error', 'Failed to import likes');
		}
	};

	const [isSharing, setIsSharing] = useState(false);
	const [unlikedHistory, setUnlikedHistory] = useState<
		{ type: 'song' | 'wendy'; id: string }[]
	>([]);

	const handleUndo = () => {
		if (unlikedHistory.length === 0) return;
		const last = unlikedHistory[unlikedHistory.length - 1];
		if (last.type === 'song') {
			toggleSongLike(last.id);
		} else {
			toggleWendyLike(last.id);
		}
		setUnlikedHistory((prev) => prev.slice(0, -1));
	};

	const captureAndShare = async () => {
		setIsSharing(true);
		// Wait for render to update
		setTimeout(async () => {
			try {
				const uri = await captureRef(viewShotRef, {
					format: 'png',
					quality: 0.8,
				});
				setIsSharing(false);
				await Sharing.shareAsync(uri);
			} catch (e) {
				console.error(e);
				setIsSharing(false);
				Alert.alert('Error', 'Failed to share recap');
			}
		}, 100);
	};

	if (wendies.length === 0) {
		return (
			<View style={[styles.center, { backgroundColor: colors.background }]}>
				<Text style={{ color: colors.textSecondary }}>Loading data...</Text>
			</View>
		);
	}

	return (
		<GestureHandlerRootView
			style={{ flex: 1, backgroundColor: colors.background }}
		>
			<View style={styles.header}>
				<Text style={[styles.title, { color: colors.text }]}>Recap</Text>
				<View style={{ flexDirection: 'row', gap: 16 }}>
					<TouchableOpacity onPress={handleImport}>
						<Ionicons
							name='cloud-download-outline'
							size={24}
							color={colors.primary}
						/>
					</TouchableOpacity>
					<TouchableOpacity onPress={handleExport}>
						<Ionicons
							name='cloud-upload-outline'
							size={24}
							color={colors.primary}
						/>
					</TouchableOpacity>
					{unlikedHistory.length > 0 && (
						<TouchableOpacity onPress={handleUndo}>
							<Ionicons name='arrow-undo' size={24} color={colors.primary} />
						</TouchableOpacity>
					)}
					<TouchableOpacity
						onPress={captureAndShare}
						disabled={isSharing}
						style={{ opacity: isSharing ? 0.5 : 1 }}
					>
						<Ionicons name='share-outline' size={24} color={colors.primary} />
					</TouchableOpacity>
				</View>
			</View>

			{/* Year Selector */}
			<View style={styles.yearSelector}>
				<ScrollView horizontal showsHorizontalScrollIndicator={false}>
					{years.map((year) => (
						<TouchableOpacity
							key={year}
							onPress={() => setSelectedYear(year)}
							style={[
								styles.yearChip,
								selectedYear === year && { backgroundColor: colors.primary },
							]}
						>
							<Text
								style={[
									styles.yearText,
									{ color: selectedYear === year ? 'white' : colors.text },
								]}
							>
								{year}
							</Text>
						</TouchableOpacity>
					))}
				</ScrollView>
			</View>

			<NestableScrollContainer style={{ flex: 1 }}>
				<View
					ref={viewShotRef}
					collapsable={false}
					style={{
						backgroundColor: colors.background,
						padding: 16,
						paddingBottom: 100,
					}}
				>
					<Text style={[styles.recapTitle, { color: colors.text }]}>
						Wendy Recap {selectedYear}
					</Text>

					{/* Fiji Songs */}
					<Text style={[styles.sectionTitle, { color: colors.primary }]}>
						FijiJoe&apos;s 4 Best Songs
					</Text>
					{fijiSongs.length === 0 ? (
						<Text style={{ color: colors.textSecondary, marginBottom: 16 }}>
							No liked songs found for this year.
						</Text>
					) : (
						<View style={{ height: fijiSongs.length * 76 }}>
							<NestableDraggableFlatList
								data={fijiSongs}
								onDragEnd={({ data }) => setFijiSongs(data)}
								keyExtractor={(item) => item.track.id}
								renderItem={(params) => (
									<SongItem
										{...params}
										colors={colors}
										addToUserQueue={addToUserQueue}
										toggleSongLike={toggleSongLike}
										setUnlikedHistory={setUnlikedHistory}
										play={play}
										isSharing={isSharing}
										renderLeftActions={renderLeftActions}
										renderRightActions={renderRightActions}
									/>
								)}
							/>
						</View>
					)}

					{/* Zay Songs */}
					<Text
						style={[
							styles.sectionTitle,
							{ color: colors.primary, marginTop: 24 },
						]}
					>
						Zay&apos;s 4 Best Songs
					</Text>
					{zaySongs.length === 0 ? (
						<Text style={{ color: colors.textSecondary, marginBottom: 16 }}>
							No liked songs found for this year.
						</Text>
					) : (
						<View style={{ height: zaySongs.length * 76 }}>
							<NestableDraggableFlatList
								data={zaySongs}
								onDragEnd={({ data }) => setZaySongs(data)}
								keyExtractor={(item) => item.track.id}
								renderItem={(params) => (
									<SongItem
										{...params}
										colors={colors}
										addToUserQueue={addToUserQueue}
										toggleSongLike={toggleSongLike}
										setUnlikedHistory={setUnlikedHistory}
										play={play}
										isSharing={isSharing}
										renderLeftActions={renderLeftActions}
										renderRightActions={renderRightActions}
									/>
								)}
							/>
						</View>
					)}

					{/* Fiji Wendies */}
					<Text
						style={[
							styles.sectionTitle,
							{ color: colors.primary, marginTop: 24 },
						]}
					>
						FijiJoe&apos;s Best Wendy
					</Text>
					{fijiWendies.length === 0 ? (
						<Text style={{ color: colors.textSecondary, marginBottom: 16 }}>
							No liked Wendies found for this year.
						</Text>
					) : (
						<View style={{ height: fijiWendies.length * 240 }}>
							<NestableDraggableFlatList
								data={fijiWendies}
								onDragEnd={({ data }) => setFijiWendies(data)}
								keyExtractor={(item) => item.id}
								renderItem={(params) => (
									<WendyItem
										{...params}
										colors={colors}
										addToUserQueue={addToUserQueue}
										toggleWendyLike={toggleWendyLike}
										setUnlikedHistory={setUnlikedHistory}
										play={play}
										isSharing={isSharing}
										renderLeftActions={renderLeftActions}
										renderRightActions={renderRightActions}
										router={router}
									/>
								)}
							/>
						</View>
					)}

					{/* Zay Wendies */}
					<Text
						style={[
							styles.sectionTitle,
							{ color: colors.primary, marginTop: 24 },
						]}
					>
						Zay&apos;s Best Wendy
					</Text>
					{zayWendies.length === 0 ? (
						<Text style={{ color: colors.textSecondary, marginBottom: 16 }}>
							No liked Wendies found for this year.
						</Text>
					) : (
						<View style={{ height: zayWendies.length * 240 }}>
							<NestableDraggableFlatList
								data={zayWendies}
								onDragEnd={({ data }) => setZayWendies(data)}
								keyExtractor={(item) => item.id}
								renderItem={(params) => (
									<WendyItem
										{...params}
										colors={colors}
										addToUserQueue={addToUserQueue}
										toggleWendyLike={toggleWendyLike}
										setUnlikedHistory={setUnlikedHistory}
										play={play}
										isSharing={isSharing}
										renderLeftActions={renderLeftActions}
										renderRightActions={renderRightActions}
										router={router}
									/>
								)}
							/>
						</View>
					)}
				</View>
			</NestableScrollContainer>
		</GestureHandlerRootView>
	);
}

const styles = StyleSheet.create({
	header: {
		padding: 16,
		paddingTop: 60,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	title: {
		fontSize: 28,
		fontWeight: 'bold',
	},
	center: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	yearSelector: {
		paddingHorizontal: 16,
		marginBottom: 16,
	},
	yearChip: {
		paddingHorizontal: 16,
		paddingVertical: 8,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: '#333',
		marginRight: 8,
	},
	yearText: {
		fontWeight: '600',
	},
	sectionTitle: {
		fontSize: 20,
		fontWeight: 'bold',
		marginBottom: 12,
	},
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
	recapTitle: {
		fontSize: 32,
		fontWeight: 'bold',
		textAlign: 'center',
		marginBottom: 24,
		marginTop: 8,
	},
});
