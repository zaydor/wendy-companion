import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '../src/features/auth/authStore';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../src/features/theme/useTheme';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
	const loadToken = useAuthStore((state) => state.loadToken);
	const { isDark } = useTheme();

	useEffect(() => {
		loadToken();
	}, [loadToken]);

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<StatusBar style={isDark ? 'light' : 'dark'} />
			<Stack screenOptions={{ headerShown: false }}>
				<Stack.Screen name='index' />
				<Stack.Screen name='(tabs)' />
			</Stack>
		</GestureHandlerRootView>
	);
}
