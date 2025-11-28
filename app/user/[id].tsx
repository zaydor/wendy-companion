import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useWendyStore } from '../../src/features/wendy/wendyStore';
import { useTheme } from '../../src/features/theme/useTheme';
import { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function UserProfileScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const { wendies } = useWendyStore();
	const { colors } = useTheme();

	const userWendies = useMemo(() => {
		return wendies
			.filter((w) => w.creator?.id === id)
			.sort(
				(a, b) =>
					new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime()
			);
	}, [wendies, id]);

	const user = userWendies[0]?.creator;

	const stats = useMemo(() => {
		if (userWendies.length < 2) {
			return { maxGapDays: 0 };
		}

		let maxGap = 0;
		for (let i = 1; i < userWendies.length; i++) {
			const prev = new Date(userWendies[i - 1].dateAdded).getTime();
			const curr = new Date(userWendies[i].dateAdded).getTime();
			const gap = curr - prev;
			if (gap > maxGap) {
				maxGap = gap;
			}
		}

		const days = Math.floor(maxGap / (1000 * 60 * 60 * 24));
		return { maxGapDays: days };
	}, [userWendies]);

	if (!user) {
		return (
			<View style={[styles.container, { backgroundColor: colors.background }]}>
				<Text style={{ color: colors.text }}>User not found</Text>
			</View>
		);
	}

	return (
		<ScrollView
			style={[styles.container, { backgroundColor: colors.background }]}
			contentContainerStyle={styles.content}
		>
			<Stack.Screen
				options={{
					headerShown: true,
					headerTitle: '',
					headerStyle: { backgroundColor: colors.background },
					headerTintColor: colors.primary,
					headerBackTitle: 'Back',
				}}
			/>

			<View style={styles.profileHeader}>
				{user.images?.[0]?.url ? (
					<Image source={{ uri: user.images[0].url }} style={styles.avatar} />
				) : (
					<View
						style={[
							styles.avatar,
							{
								backgroundColor: '#333',
								justifyContent: 'center',
								alignItems: 'center',
							},
						]}
					>
						<Ionicons name='person' size={60} color='#666' />
					</View>
				)}
				<Text style={[styles.name, { color: colors.text }]}>
					{user.display_name}
				</Text>
			</View>

			<View style={styles.statsContainer}>
				<View
					style={[styles.statCard, { backgroundColor: colors.cardBackground }]}
				>
					<Text style={[styles.statValue, { color: colors.primary }]}>
						{userWendies.length}
					</Text>
					<Text style={[styles.statLabel, { color: colors.textSecondary }]}>
						Wendies Added
					</Text>
				</View>

				<View
					style={[styles.statCard, { backgroundColor: colors.cardBackground }]}
				>
					<Text style={[styles.statValue, { color: colors.primary }]}>
						{stats.maxGapDays}
					</Text>
					<Text style={[styles.statLabel, { color: colors.textSecondary }]}>
						Most Days between Wendys
					</Text>
				</View>
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	content: {
		padding: 20,
		alignItems: 'center',
	},
	profileHeader: {
		alignItems: 'center',
		marginBottom: 40,
		marginTop: 20,
	},
	avatar: {
		width: 120,
		height: 120,
		borderRadius: 60,
		marginBottom: 16,
	},
	name: {
		fontSize: 24,
		fontWeight: 'bold',
	},
	statsContainer: {
		flexDirection: 'row',
		gap: 16,
		width: '100%',
	},
	statCard: {
		flex: 1,
		padding: 20,
		borderRadius: 16,
		alignItems: 'center',
		justifyContent: 'center',
	},
	statValue: {
		fontSize: 32,
		fontWeight: 'bold',
		marginBottom: 8,
	},
	statLabel: {
		fontSize: 14,
		textAlign: 'center',
	},
});
