import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	Button,
	Alert,
} from 'react-native';
import { useTheme } from '../../src/features/theme/useTheme';
import { useThemeStore } from '../../src/features/theme/themeStore';
import {
	ThemeType,
	AccentColorType,
	AccentColors,
} from '../../src/config/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useFavoritesStore } from '../../src/features/favorites/favoritesStore';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
	const { colors } = useTheme();
	const { themeMode, setThemeMode, accentColor, setAccentColor } =
		useThemeStore();
	const logout = useAuthStore((state) => state.logout);
	const clearAllLikes = useFavoritesStore((state) => state.clearAllLikes);
	const router = useRouter();

	const handleDeleteAllData = () => {
		Alert.alert(
			'Delete All Data',
			'Are you sure you want to delete all your data? This includes liked songs and Wendies. This action cannot be undone.',
			[
				{
					text: 'Cancel',
					style: 'cancel',
				},
				{
					text: 'Delete',
					style: 'destructive',
					onPress: () => {
						clearAllLikes();
					},
				},
			]
		);
	};

	const renderOption = (label: string, value: ThemeType) => (
		<TouchableOpacity
			style={[
				styles.option,
				{
					backgroundColor: colors.cardBackground,
					borderColor: colors.border,
				},
			]}
			onPress={() => setThemeMode(value)}
		>
			<Text style={[styles.optionText, { color: colors.text }]}>{label}</Text>
			<Ionicons
				name='checkmark-circle'
				size={24}
				color={colors.primary}
				style={{ opacity: themeMode === value ? 1 : 0 }}
			/>
		</TouchableOpacity>
	);

	const renderColorOption = (colorKey: AccentColorType) => (
		<TouchableOpacity
			key={colorKey}
			style={[
				styles.colorOption,
				{
					backgroundColor: AccentColors[colorKey],
				},
			]}
			onPress={() => setAccentColor(colorKey)}
		>
			{accentColor === colorKey && (
				<Ionicons name='checkmark' size={24} color='#FFFFFF' />
			)}
		</TouchableOpacity>
	);

	return (
		<View style={[styles.container, { backgroundColor: colors.background }]}>
			<Text style={[styles.header, { color: colors.text }]}>Appearance</Text>
			<View style={styles.section}>
				{renderOption('Light Mode', 'light')}
				{renderOption('Dark Mode', 'dark')}
				{renderOption('System Default', 'system')}
			</View>

			<Text style={[styles.header, { color: colors.text, marginTop: 32 }]}>
				Accent Color
			</Text>
			<View style={styles.colorSection}>
				{renderColorOption('red')}
				{renderColorOption('green')}
				{renderColorOption('blue')}
			</View>

			<View style={{ marginTop: 48 }}>
				<Button
					onPress={handleDeleteAllData}
					title='Delete All Data'
					color={'#FF3B30'}
				/>
				<View style={{ height: 16 }} />
				<Button
					onPress={() => {
						logout();
						router.replace('/');
					}}
					title='Logout'
					color={'#FF3B30'}
				/>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 16,
	},
	header: {
		fontSize: 24,
		fontWeight: 'bold',
		marginBottom: 24,
	},
	section: {
		gap: 12,
	},
	option: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: 16,
		borderRadius: 12,
		borderWidth: 1,
	},
	optionText: {
		fontSize: 16,
		fontWeight: '500',
	},
	colorSection: {
		flexDirection: 'row',
		gap: 16,
	},
	colorOption: {
		width: 48,
		height: 48,
		borderRadius: 24,
		justifyContent: 'center',
		alignItems: 'center',
	},
});
