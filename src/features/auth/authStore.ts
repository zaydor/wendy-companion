import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
	token: string | null;
	refreshToken: string | null;
	expiresAt: number | null;
	setTokens: (
		token: string,
		refreshToken: string,
		expiresIn: number
	) => Promise<void>;
	loadToken: () => Promise<void>;
	logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
	token: null,
	refreshToken: null,
	expiresAt: null,
	setTokens: async (token, refreshToken, expiresIn) => {
		const expiresAt = Date.now() + expiresIn * 1000;
		await SecureStore.setItemAsync('spotify_token', token);
		if (refreshToken) {
			await SecureStore.setItemAsync('spotify_refresh_token', refreshToken);
		}
		await SecureStore.setItemAsync('spotify_expires_at', expiresAt.toString());
		set({ token, refreshToken, expiresAt });
	},
	loadToken: async () => {
		const token = await SecureStore.getItemAsync('spotify_token');
		const refreshToken = await SecureStore.getItemAsync(
			'spotify_refresh_token'
		);
		const expiresAtStr = await SecureStore.getItemAsync('spotify_expires_at');
		const expiresAt = expiresAtStr ? parseInt(expiresAtStr, 10) : null;
		set({ token, refreshToken, expiresAt });
	},
	logout: async () => {
		await SecureStore.deleteItemAsync('spotify_token');
		await SecureStore.deleteItemAsync('spotify_refresh_token');
		await SecureStore.deleteItemAsync('spotify_expires_at');
		set({ token: null, refreshToken: null, expiresAt: null });
	},
}));
