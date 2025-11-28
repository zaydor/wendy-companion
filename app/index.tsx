import { View, Text, StyleSheet, Button } from 'react-native';
import { useSpotifyAuth } from '../src/features/auth/useSpotifyAuth';
import { useEffect } from 'react';
import { useAuthStore } from '../src/features/auth/authStore';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/features/theme/useTheme';

export default function LoginScreen() {
	const { promptAsync, request } = useSpotifyAuth();
	const { token, loadToken } = useAuthStore();
	const router = useRouter();
	const { colors } = useTheme();

	useEffect(() => {
		loadToken();
	}, [loadToken]);

	useEffect(() => {
		if (token) {
			router.replace('/(tabs)/home');
		}
	}, [token, router]);

	return (
		<View style={[styles.container, { backgroundColor: colors.background }]}>
			<Text style={[styles.title, { color: colors.text }]}>
				Wendy Companion
			</Text>
			<Button
				disabled={!request}
				title='Connect with Spotify'
				onPress={() => {
					promptAsync();
				}}
				color={colors.primary}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	title: {
		fontSize: 32,
		fontWeight: 'bold',
		marginBottom: 48,
	},
});
