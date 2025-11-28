import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritesState {
	likedSongIds: string[];
	likedWendyIds: string[];
	toggleSongLike: (id: string) => void;
	toggleWendyLike: (id: string) => void;
	isSongLiked: (id: string) => boolean;
	isWendyLiked: (id: string) => boolean;
	clearAllLikes: () => void;
	addSongLikes: (ids: string[]) => void;
	addWendyLikes: (ids: string[]) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
	persist(
		(set, get) => ({
			likedSongIds: [],
			likedWendyIds: [],
			toggleSongLike: (id) => {
				const { likedSongIds } = get();
				if (likedSongIds.includes(id)) {
					set({ likedSongIds: likedSongIds.filter((songId) => songId !== id) });
				} else {
					set({ likedSongIds: [...likedSongIds, id] });
				}
			},
			toggleWendyLike: (id) => {
				const { likedWendyIds } = get();
				if (likedWendyIds.includes(id)) {
					set({
						likedWendyIds: likedWendyIds.filter((wendyId) => wendyId !== id),
					});
				} else {
					set({ likedWendyIds: [...likedWendyIds, id] });
				}
			},
			isSongLiked: (id) => get().likedSongIds.includes(id),
			isWendyLiked: (id) => get().likedWendyIds.includes(id),
			clearAllLikes: () => set({ likedSongIds: [], likedWendyIds: [] }),
			addSongLikes: (ids) => {
				const { likedSongIds } = get();
				const newIds = ids.filter((id) => !likedSongIds.includes(id));
				if (newIds.length > 0) {
					set({ likedSongIds: [...likedSongIds, ...newIds] });
				}
			},
			addWendyLikes: (ids) => {
				const { likedWendyIds } = get();
				const newIds = ids.filter((id) => !likedWendyIds.includes(id));
				if (newIds.length > 0) {
					set({ likedWendyIds: [...likedWendyIds, ...newIds] });
				}
			},
		}),
		{
			name: 'favorites-storage',
			storage: createJSONStorage(() => AsyncStorage),
		}
	)
);
