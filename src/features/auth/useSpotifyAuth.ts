import * as WebBrowser from 'expo-web-browser';
import {
	useAuthRequest,
	ResponseType,
	exchangeCodeAsync,
} from 'expo-auth-session';
import { useEffect } from 'react';
import { Env } from '../../config/env';
import { useAuthStore } from './authStore';
import { useRouter } from 'expo-router';

WebBrowser.maybeCompleteAuthSession();

const discovery = {
	authorizationEndpoint: 'https://accounts.spotify.com/authorize',
	tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

export const useSpotifyAuth = () => {
	const setTokens = useAuthStore((state) => state.setTokens);
	const router = useRouter();

	// Force the redirect URI to the native scheme
	const redirectUri = 'com.wendycompanion://callback';

	const [request, response, promptAsync] = useAuthRequest(
		{
			clientId: Env.spotifyClientId,
			scopes: Env.spotifyScopes.split(' '),
			usePKCE: true,
			responseType: ResponseType.Code,
			redirectUri,
		},
		discovery
	);

	useEffect(() => {
		if (response?.type === 'success') {
			const { code } = response.params;

			// Exchange code for token using PKCE
			exchangeCodeAsync(
				{
					clientId: Env.spotifyClientId,
					code,
					redirectUri,
					extraParams: {
						code_verifier: request?.codeVerifier || '',
					},
				},
				discovery
			)
				.then(async (tokenResponse) => {
					if (tokenResponse.accessToken && tokenResponse.refreshToken) {
						await setTokens(
							tokenResponse.accessToken,
							tokenResponse.refreshToken,
							tokenResponse.expiresIn || 3600
						);
						router.replace('/(tabs)/home');
					}
				})
				.catch((error) => {
					console.error('Token Exchange Error:', error);
				});
		} else if (response?.type === 'error') {
			console.error('Auth Error:', response.error);
		}
	}, [response, request?.codeVerifier, setTokens, router]);

	return {
		request,
		promptAsync,
	};
};
