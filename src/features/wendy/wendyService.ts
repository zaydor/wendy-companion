import { PlaylistTrack, SpotifyUser, getUser } from '../spotify/spotifyService';

export interface Wendy {
	id: string;
	tracks: PlaylistTrack[];
	creator: SpotifyUser | null;
	dateAdded: string;
	isComplete: boolean;
}

export const parseWendies = async (
	playlistTracks: PlaylistTrack[]
): Promise<Wendy[]> => {
	const wendies: Wendy[] = [];
	let currentTracks: PlaylistTrack[] = [];
	let currentUserId: string | null = null;
	let currentStartDate: string | null = null;

	const userCache: Record<string, SpotifyUser> = {};

	const getCachedUser = async (id: string) => {
		if (userCache[id]) return userCache[id];
		try {
			const user = await getUser(id);
			userCache[id] = user;
			return user;
		} catch {
			return { id, display_name: 'Unknown', images: [] };
		}
	};

	const closeWendy = async () => {
		if (currentTracks.length === 0) return;

		const creator = currentUserId ? await getCachedUser(currentUserId) : null;
		const firstTrackId = currentTracks[0]?.track.id || 'empty';
		const stableId = `wendy_${
			currentUserId || 'unknown'
		}_${currentStartDate}_${firstTrackId}`;

		wendies.push({
			id: stableId,
			tracks: [...currentTracks],
			creator,
			dateAdded: currentStartDate || new Date().toISOString(),
			isComplete: currentTracks.length === 4,
		});
		currentTracks = [];
		currentStartDate = null;
	};

	for (const item of playlistTracks) {
		const track = item.track;
		if (!track) continue;

		const addedBy = item.added_by.id;
		const addedAt = item.added_at;

		if (
			track.name.toLowerCase().includes('the library') &&
			track.artists.some((a) =>
				a.name.toLowerCase().includes('childish gambino')
			)
		) {
			await closeWendy();
			currentUserId = null;
			continue;
		}

		if (currentUserId && addedBy !== currentUserId) {
			await closeWendy();
		}

		if (currentTracks.length === 0) {
			currentUserId = addedBy;
			currentStartDate = addedAt;
		}

		currentTracks.push(item);

		if (currentTracks.length === 4) {
			await closeWendy();
		}
	}

	await closeWendy();
	return wendies;
};
