import { useColorScheme } from 'react-native';
import { useThemeStore } from './themeStore';
import { Colors, AccentColors } from '../../config/theme';

export const useTheme = () => {
	const themeMode = useThemeStore((state) => state.themeMode);
	const accentColor = useThemeStore((state) => state.accentColor);
	const systemScheme = useColorScheme();

	const activeTheme =
		themeMode === 'system' ? systemScheme || 'light' : themeMode;

	const colors = {
		...Colors[activeTheme],
		primary: AccentColors[accentColor],
	};

	return {
		theme: activeTheme,
		colors,
		isDark: activeTheme === 'dark',
	};
};
