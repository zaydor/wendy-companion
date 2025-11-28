import axios from 'axios';
import { useAuthStore } from '../auth/authStore';
import { Env } from '../../config/env';

const api = axios.create({
	baseURL: 'https://api.spotify.com/v1',
});

const refreshAccessToken = async () => {
	const { refreshToken, setTokens, logout } = useAuthStore.getState();
	if (!refreshToken) {
		return null;
	}

	try {
		const response = await axios.post(
			'https://accounts.spotify.com/api/token',
			new URLSearchParams({
				grant_type: 'refresh_token',
				refresh_token: refreshToken,
				client_id: Env.spotifyClientId,
			}).toString(),
			{
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded',
				},
			}
		);

		const {
			access_token,
			expires_in,
			refresh_token: newRefreshToken,
		} = response.data;

		await setTokens(access_token, newRefreshToken || refreshToken, expires_in);
		return access_token;
	} catch (error) {
		console.error('Failed to refresh token', error);
		logout();
		return null;
	}
};

api.interceptors.request.use(async (config) => {
	const { token, expiresAt } = useAuthStore.getState();

	if (expiresAt && Date.now() > expiresAt - 60000) {
		const newToken = await refreshAccessToken();
		if (newToken) {
			config.headers.Authorization = `Bearer ${newToken}`;
			return config;
		}
	}

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config;
		if (error.response?.status === 401 && !originalRequest._retry) {
			console.log('401 detected, attempting refresh...');
			originalRequest._retry = true;
			const newToken = await refreshAccessToken();
			if (newToken) {
				console.log('Token refreshed successfully, retrying request...');
				originalRequest.headers.Authorization = `Bearer ${newToken}`;
				return api(originalRequest);
			} else {
				console.log('Token refresh failed.');
			}
		}
		return Promise.reject(error);
	}
);

export interface SpotifyUser {
	id: string;
	display_name: string;
	images: { url: string }[];
}

export interface SpotifyTrack {
	id: string;
	name: string;
	uri: string;
	duration_ms: number;
	artists: { name: string }[];
	album: { images: { url: string }[] };
}

export interface PlaylistTrack {
	added_at: string;
	added_by: { id: string };
	track: SpotifyTrack;
}

export interface SpotifyDevice {
	id: string;
	is_active: boolean;
	is_private_session: boolean;
	is_restricted: boolean;
	name: string;
	type: string;
	volume_percent: number;
}

export interface PlaybackState {
	device: SpotifyDevice;
	repeat_state: string;
	shuffle_state: boolean;
	context: { uri: string } | null;
	timestamp: number;
	progress_ms: number;
	is_playing: boolean;
	item: SpotifyTrack | null;
}

export const getPlaylistTracks = async (
	playlistId: string
): Promise<PlaylistTrack[]> => {
	let tracks: PlaylistTrack[] = [];
	let nextUrl:
		| string
		| null = `https://api.spotify.com/v1/playlists/${playlistId}/tracks`;

	while (nextUrl) {
		const response: { data: { items: PlaylistTrack[]; next: string | null } } =
			await api.get(nextUrl);
		tracks = [...tracks, ...response.data.items];
		nextUrl = response.data.next;
	}

	return tracks;
};

export const getUser = async (userId: string): Promise<SpotifyUser> => {
	const response = await api.get(`/users/${userId}`);
	return response.data;
};

export const getDevices = async (): Promise<SpotifyDevice[]> => {
	const response = await api.get('/me/player/devices');
	return response.data.devices;
};

export const transferPlayback = async (deviceId: string) => {
	await api.put('/me/player', {
		device_ids: [deviceId],
		play: true,
	});
};

export const getPlaybackState = async (): Promise<PlaybackState | null> => {
	const response = await api.get('/me/player');
	if (response.status === 204) return null;
	return response.data;
};

export const playTrack = async (
	uri: string,
	deviceId?: string,
	contextUri?: string
) => {
	const params: any = {};
	if (contextUri) {
		params.context_uri = contextUri;
		params.offset = { uri };
	} else {
		params.uris = [uri];
	}
	const query = deviceId ? `?device_id=${deviceId}` : '';
	await api.put(`/me/player/play${query}`, params);
};

export const resumePlayback = async () => {
	await api.put('/me/player/play');
};

export const pauseTrack = async () => {
	await api.put('/me/player/pause');
};

export const nextTrack = async () => {
	await api.post('/me/player/next');
};

export const previousTrack = async () => {
	await api.post('/me/player/previous');
};

export const seekTo = async (positionMs: number) => {
	const pos = Math.floor(positionMs);
	await api.put(`/me/player/seek?position_ms=${pos}`);
};

export const setShuffle = async (state: boolean) => {
	await api.put(`/me/player/shuffle?state=${state}`);
};

export const setRepeat = async (state: 'track' | 'context' | 'off') => {
	await api.put(`/me/player/repeat?state=${state}`);
};

export const getQueue = async (): Promise<{
	currently_playing: SpotifyTrack | null;
	queue: SpotifyTrack[];
}> => {
	const response = await api.get('/me/player/queue');
	return response.data;
};

export const addToQueue = async (uri: string) => {
	await api.post(`/me/player/queue?uri=${uri}`);
};
