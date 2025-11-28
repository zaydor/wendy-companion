import { Tabs, useRouter } from 'expo-router';
import { View, Animated, useWindowDimensions } from 'react-native';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useTheme } from '../../src/features/theme/useTheme';
import { ExpandablePlayer } from '../../src/components/Player/ExpandablePlayer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import { LAYOUT } from '../../src/config/layout';
import { CustomTabBar } from '../../src/components/CustomTabBar';

const { MINI_PLAYER_HEIGHT, TAB_BAR_HEIGHT } = LAYOUT;

function TabLayout() {
	const token = useAuthStore((state) => state.token);
	const router = useRouter();
	const { colors } = useTheme();
	const insets = useSafeAreaInsets();
	const { height: SCREEN_HEIGHT } = useWindowDimensions();
	const [containerHeight, setContainerHeight] = useState(0);

	const COLLAPSED_Y =
		(containerHeight || SCREEN_HEIGHT) -
		(MINI_PLAYER_HEIGHT + TAB_BAR_HEIGHT + insets.bottom);
	const playerTranslateY = useRef(new Animated.Value(COLLAPSED_Y)).current;

	// Update the animated value when dimensions change
	useEffect(() => {
		playerTranslateY.setValue(COLLAPSED_Y);
	}, [COLLAPSED_Y, playerTranslateY]);

	useEffect(() => {
		if (!token) {
			router.replace('/');
		}
	}, [token, router]);

	return (
		<>
			<Tabs
				tabBar={() => null}
				screenOptions={{
					headerStyle: {
						backgroundColor: colors.background,
					},
					headerTintColor: colors.text,
					// Add padding to bottom of screens to account for custom tab bar
					sceneStyle: {
						paddingBottom: TAB_BAR_HEIGHT + insets.bottom,
						backgroundColor: colors.background,
					},
				}}
			>
				<Tabs.Screen
					name='home'
					options={{
						title: 'Home',
					}}
				/>
				<Tabs.Screen
					name='recap'
					options={{
						title: 'Recap',
						headerShown: false,
					}}
				/>
				<Tabs.Screen
					name='settings'
					options={{
						title: 'Settings',
					}}
				/>
			</Tabs>

			{/* Player sits above the content but below the tab bar (visually, when collapsed) */}
			<View
				style={{
					position: 'absolute',
					top: 0,
					bottom: 0,
					left: 0,
					right: 0,
					pointerEvents: 'box-none',
					zIndex: 50,
				}}
				onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}
			>
				<ExpandablePlayer
					translateY={playerTranslateY}
					collapsedY={COLLAPSED_Y}
				/>
			</View>

			{/* Custom Tab Bar sits on top of everything */}
			<CustomTabBar translateY={playerTranslateY} collapsedY={COLLAPSED_Y} />
		</>
	);
}

export default TabLayout;
