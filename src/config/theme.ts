export const Colors = {
	light: {
		background: '#FFFFFF',
		text: '#000000',
		textSecondary: '#666666',
		cardBackground: '#F5F5F5',
		primary: '#1DB954',
		border: '#E0E0E0',
		tabBar: '#FFFFFF',
	},
	dark: {
		background: '#121212',
		text: '#FFFFFF',
		textSecondary: '#B3B3B3',
		cardBackground: '#1E1E1E',
		primary: '#1DB954',
		border: '#333333',
		tabBar: '#121212',
	},
};

export const AccentColors = {
	red: '#FF3B30',
	green: '#1DB954',
	blue: '#007AFF',
};

export type ThemeType = 'light' | 'dark' | 'system';
export type AccentColorType = keyof typeof AccentColors;
