import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeType, AccentColorType } from '../../config/theme';

interface ThemeState {
	themeMode: ThemeType;
	accentColor: AccentColorType;
	setThemeMode: (mode: ThemeType) => void;
	setAccentColor: (color: AccentColorType) => void;
}

export const useThemeStore = create<ThemeState>()(
	persist(
		(set) => ({
			themeMode: 'system',
			accentColor: 'red',
			setThemeMode: (mode) => set({ themeMode: mode }),
			setAccentColor: (color) => set({ accentColor: color }),
		}),
		{
			name: 'theme-storage',
			storage: createJSONStorage(() => AsyncStorage),
		}
	)
);
