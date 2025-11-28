import {
	View,
	StyleSheet,
	FlatList,
	ActivityIndicator,
	TouchableOpacity,
} from 'react-native';
import { useEffect, useState, useMemo, useLayoutEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { getPlaylistTracks } from '../../src/features/spotify/spotifyService';
import { parseWendies } from '../../src/features/wendy/wendyService';
import { Env } from '../../src/config/env';
import { WendyCard } from '../../src/components/WendyCard';
import { SortFilterModal } from '../../src/components/SortFilterModal';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useTheme } from '../../src/features/theme/useTheme';
import { usePlayerStore } from '../../src/features/player/playerStore';
import { useWendyStore } from '../../src/features/wendy/wendyStore';

export default function HomeScreen() {
	const { wendies, setWendies, isLoading, setIsLoading } = useWendyStore();
	const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
	const [filterYear, setFilterYear] = useState<string | null>(null);
	const [filterUser, setFilterUser] = useState<string | null>(null);
	const [modalVisible, setModalVisible] = useState(false);

	const token = useAuthStore((state) => state.token);
	const { colors } = useTheme();
	const setAllTracks = usePlayerStore((state) => state.setAllTracks);
	const navigation = useNavigation();

	useLayoutEffect(() => {
		navigation.setOptions({
			headerRight: () => (
				<TouchableOpacity
					onPress={() => setModalVisible(true)}
					style={{ marginRight: 16 }}
				>
					<Ionicons name='filter-circle' size={36} color={colors.primary} />
				</TouchableOpacity>
			),
		});
	}, [navigation, colors.primary]);

	useEffect(() => {
		const loadData = async () => {
			if (!token || wendies.length > 0) return;
			setIsLoading(true);
			try {
				const tracks = await getPlaylistTracks(Env.spotifyPlaylistId);
				const parsed = await parseWendies(tracks);
				setWendies(parsed);
			} catch (e) {
				console.error(e);
			} finally {
				setIsLoading(false);
			}
		};

		loadData();
	}, [token, wendies.length, setIsLoading, setWendies]);

	const availableYears = useMemo(() => {
		const years = new Set<string>();
		wendies.forEach((w) => {
			const year = new Date(w.dateAdded).getFullYear().toString();
			years.add(year);
		});
		return Array.from(years).sort().reverse();
	}, [wendies]);

	const availableUsers = useMemo(() => {
		const users = new Set<string>();
		wendies.forEach((w) => {
			if (w.creator?.display_name) {
				users.add(w.creator.display_name);
			}
		});
		return Array.from(users).sort();
	}, [wendies]);

	const processedWendies = useMemo(() => {
		let result = [...wendies];

		// Filter
		if (filterYear) {
			result = result.filter(
				(w) => new Date(w.dateAdded).getFullYear().toString() === filterYear
			);
		}
		if (filterUser) {
			result = result.filter((w) => w.creator?.display_name === filterUser);
		}

		// Sort
		result.sort((a, b) => {
			const dateA = new Date(a.dateAdded).getTime();
			const dateB = new Date(b.dateAdded).getTime();
			return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
		});

		return result;
	}, [wendies, sortOrder, filterYear, filterUser]);

	useEffect(() => {
		if (processedWendies.length > 0) {
			const allTracks = processedWendies.flatMap((w) =>
				w.tracks.map((t) => t.track)
			);
			setAllTracks(allTracks);
		}
	}, [processedWendies, setAllTracks]);

	if (isLoading) {
		return (
			<View style={[styles.center, { backgroundColor: colors.background }]}>
				<ActivityIndicator size='large' color={colors.primary} />
			</View>
		);
	}

	return (
		<View style={[styles.container, { backgroundColor: colors.background }]}>
			<FlatList
				data={processedWendies}
				renderItem={({ item }) => <WendyCard wendy={item} />}
				keyExtractor={(item) => item.id}
				contentContainerStyle={styles.list}
			/>

			<SortFilterModal
				visible={modalVisible}
				onClose={() => setModalVisible(false)}
				sortOrder={sortOrder}
				setSortOrder={setSortOrder}
				filterYear={filterYear}
				setFilterYear={setFilterYear}
				filterUser={filterUser}
				setFilterUser={setFilterUser}
				availableYears={availableYears}
				availableUsers={availableUsers}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	center: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	list: {
		padding: 16,
	},
});
