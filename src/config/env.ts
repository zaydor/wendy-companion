export const Env = {
	spotifyClientId: process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID || '',
	spotifyClientSecret: process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET || '',
	spotifyRedirectUri: process.env.EXPO_PUBLIC_SPOTIFY_REDIRECT_URI || '',
	spotifyPlaylistId: process.env.EXPO_PUBLIC_SPOTIFY_PLAYLIST_ID || '',
	spotifyScopes: [
		'app-remote-control',
		'user-modify-playback-state',
		'user-read-playback-state',
		'playlist-read-private',
		'playlist-read-collaborative',
		'user-read-email',
		'user-read-private',
	].join(' '),
};
