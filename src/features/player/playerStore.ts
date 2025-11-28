import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
	SpotifyTrack,
	SpotifyDevice,
	PlaybackState,
} from '../spotify/spotifyService';

export interface QueueItem extends SpotifyTrack {
	uniqueId: string;
}

interface PlayerState {
	isPlaying: boolean;
	currentTrack: SpotifyTrack | null;
	activeDevice: SpotifyDevice | null;
	devices: SpotifyDevice[];
	progressMs: number;
	shuffleState: boolean;
	repeatState: 'off' | 'track' | 'context';
	queue: SpotifyTrack[];
	userQueue: QueueItem[];
	backgroundQueue: SpotifyTrack[];
	allTracks: SpotifyTrack[];

	setPlaybackState: (state: PlaybackState | null) => void;
	setDevices: (devices: SpotifyDevice[]) => void;
	setQueue: (queue: SpotifyTrack[]) => void;
	setIsPlaying: (isPlaying: boolean) => void;
	setUserQueue: (queue: QueueItem[]) => void;
	addToUserQueue: (track: SpotifyTrack) => void;
	removeFromUserQueue: (uniqueId: string) => void;
	reorderUserQueue: (fromIndex: number, toIndex: number) => void;
	clearUserQueue: () => void;
	setBackgroundQueue: (queue: SpotifyTrack[]) => void;
	syncBackgroundQueue: (currentTrackId: string) => void;
	setAllTracks: (tracks: SpotifyTrack[]) => void;
}

export const usePlayerStore = create<PlayerState>()(
	persist(
		(set) => ({
			isPlaying: false,
			currentTrack: null,
			activeDevice: null,
			devices: [],
			progressMs: 0,
			shuffleState: false,
			repeatState: 'off',
			queue: [],
			userQueue: [],
			backgroundQueue: [],
			allTracks: [],

			setPlaybackState: (state) => {
				if (!state) {
					set({
						isPlaying: false,
						currentTrack: null,
						activeDevice: null,
						shuffleState: false,
						repeatState: 'off',
					});
					return;
				}
				set((prev) => {
					const trackChanged = prev.currentTrack?.id !== state.item?.id;

					// Logic to remove played items from user queue
					let newUserQueue = prev.userQueue;

					if (trackChanged && state.item) {
						// If the current track was at the top of the user queue, remove it
						if (
							newUserQueue.length > 0 &&
							newUserQueue[0].id === state.item.id
						) {
							newUserQueue = newUserQueue.slice(1);
						}
					}

					// Logic to update background queue based on current track
					let newBackgroundQueue = prev.backgroundQueue;

					// If the current playing track is the first one in our background queue,
					// it means we've transitioned to it, so remove it from the queue.
					if (
						state.item &&
						newBackgroundQueue.length > 0 &&
						state.item.id === newBackgroundQueue[0].id
					) {
						newBackgroundQueue = newBackgroundQueue.slice(1);
					}

					return {
						isPlaying: state.is_playing,
						currentTrack: state.item,
						activeDevice: state.device,
						progressMs: state.progress_ms,
						shuffleState: state.shuffle_state,
						repeatState: state.repeat_state as any,
						backgroundQueue: newBackgroundQueue,
						userQueue: newUserQueue,
					};
				});
			},
			setDevices: (devices) => set({ devices }),
			setQueue: (queue) => set({ queue }),
			setIsPlaying: (isPlaying) => set({ isPlaying }),
			setUserQueue: (userQueue) => set({ userQueue }),
			addToUserQueue: (track) =>
				set((state) => ({
					userQueue: [
						...state.userQueue,
						{ ...track, uniqueId: Math.random().toString(36).substr(2, 9) },
					],
				})),
			removeFromUserQueue: (uniqueId) =>
				set((state) => ({
					userQueue: state.userQueue.filter((t) => t.uniqueId !== uniqueId),
				})),
			reorderUserQueue: (fromIndex, toIndex) =>
				set((state) => {
					const newQueue = [...state.userQueue];
					const [removed] = newQueue.splice(fromIndex, 1);
					newQueue.splice(toIndex, 0, removed);
					return { userQueue: newQueue };
				}),
			clearUserQueue: () => set({ userQueue: [] }),
			setBackgroundQueue: (backgroundQueue) => set({ backgroundQueue }),
			syncBackgroundQueue: (currentTrackId) =>
				set((state) => {
					const currentIndex = state.allTracks.findIndex(
						(t) => t.id === currentTrackId
					);
					if (currentIndex !== -1) {
						const newBackgroundQueue = state.allTracks
							.slice(currentIndex + 1)
							.filter((t) => t.name !== 'The Library - Intro');
						return { backgroundQueue: newBackgroundQueue };
					}
					return {};
				}),
			setAllTracks: (allTracks) =>
				set((state) => {
					let newBackgroundQueue = state.backgroundQueue;
					if (state.currentTrack) {
						const currentIndex = allTracks.findIndex(
							(t) => t.id === state.currentTrack?.id
						);
						if (currentIndex !== -1) {
							newBackgroundQueue = allTracks
								.slice(currentIndex + 1)
								.filter((t) => t.name !== 'The Library - Intro');
						} else {
							// If current track is not in the new list (e.g. filtered out),
							// set background queue to the entire new list
							newBackgroundQueue = allTracks.filter(
								(t) => t.name !== 'The Library - Intro'
							);
						}
					} else {
						// If no track is playing, set queue to entire list
						newBackgroundQueue = allTracks.filter(
							(t) => t.name !== 'The Library - Intro'
						);
					}
					return { allTracks, backgroundQueue: newBackgroundQueue };
				}),
		}),
		{
			name: 'player-storage',
			storage: createJSONStorage(() => AsyncStorage),
			partialize: (state) => ({
				userQueue: state.userQueue,
				backgroundQueue: state.backgroundQueue,
				allTracks: state.allTracks,
			}),
		}
	)
);
