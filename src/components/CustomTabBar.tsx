import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../features/theme/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LAYOUT } from '../config/layout';

const { TAB_BAR_HEIGHT } = LAYOUT;

interface CustomTabBarProps {
	translateY: Animated.Value;
	collapsedY: number;
}

export const CustomTabBar = ({ translateY, collapsedY }: CustomTabBarProps) => {
	const { colors } = useTheme();
	const router = useRouter();
	const pathname = usePathname();
	const insets = useSafeAreaInsets();

	const tabBarTranslateY = translateY.interpolate({
		inputRange: [0, collapsedY],
		outputRange: [TAB_BAR_HEIGHT + insets.bottom, 0],
		extrapolate: 'clamp',
	});

	const tabs = [
		{
			name: 'home',
			label: 'Home',
			icon: 'home',
			route: '/home',
		},
		{
			name: 'recap',
			label: 'Recap',
			icon: 'stats-chart',
			route: '/recap',
		},
		{
			name: 'settings',
			label: 'Settings',
			icon: 'settings',
			route: '/settings',
		},
	];

	const isActive = (route: string) => {
		if (route === '/home' && pathname === '/') return true;
		return pathname === route || pathname.startsWith(route + '/');
	};

	return (
		<Animated.View
			style={[
				styles.container,
				{
					height: TAB_BAR_HEIGHT + insets.bottom,
					backgroundColor: colors.tabBar,
					borderTopColor: colors.border,
					paddingBottom: insets.bottom,
					transform: [{ translateY: tabBarTranslateY }],
				},
			]}
		>
			{tabs.map((tab) => {
				const active = isActive(tab.route);
				return (
					<TouchableOpacity
						key={tab.name}
						style={styles.tab}
						onPress={() => router.replace(tab.route as any)}
						activeOpacity={0.7}
					>
						<Ionicons
							name={tab.icon as any}
							size={24}
							color={active ? colors.primary : colors.textSecondary}
						/>
						<Text
							style={[
								styles.label,
								{ color: active ? colors.primary : colors.textSecondary },
							]}
						>
							{tab.label}
						</Text>
					</TouchableOpacity>
				);
			})}
		</Animated.View>
	);
};

const styles = StyleSheet.create({
	container: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
		flexDirection: 'row',
		borderTopWidth: 1,
		elevation: 8,
		zIndex: 100, // Ensure it's on top
	},
	tab: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		paddingTop: 8,
	},
	label: {
		fontSize: 10,
		marginTop: 4,
		fontWeight: '500',
	},
});
