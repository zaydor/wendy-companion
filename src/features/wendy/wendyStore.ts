import { create } from 'zustand';
import { Wendy } from './wendyService';

interface WendyState {
	wendies: Wendy[];
	setWendies: (wendies: Wendy[]) => void;
	isLoading: boolean;
	setIsLoading: (isLoading: boolean) => void;
}

export const useWendyStore = create<WendyState>((set) => ({
	wendies: [],
	setWendies: (wendies) => set({ wendies }),
	isLoading: false,
	setIsLoading: (isLoading) => set({ isLoading }),
}));
