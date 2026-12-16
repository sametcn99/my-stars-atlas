import { create } from "zustand";
import type {
	CatalogFilters,
	CatalogManifest,
	ClassifiedStarRecord,
} from "./types";

const ALL = "all";
const INITIAL_CHUNKS = 2;

type CatalogState = {
	manifest: CatalogManifest | null;
	records: ClassifiedStarRecord[];
	filters: CatalogFilters;
	isLoading: boolean;
	isLoadingAll: boolean;
	error: string | null;
	loadManifest: () => Promise<void>;
	setFilter: <T extends keyof CatalogFilters>(
		key: T,
		value: CatalogFilters[T],
	) => void;
};

async function fetchJson<T>(path: string): Promise<T> {
	const response = await fetch(path, {
		headers: { Accept: "application/json" },
	});
	if (!response.ok) {
		throw new Error(
			`Request failed for ${path} with status ${response.status}.`,
		);
	}
	return response.json() as Promise<T>;
}

function chunkPath(index: number): string {
	return `./data/stars-${String(index).padStart(3, "0")}.json`;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
	manifest: null,
	records: [],
	filters: {
		query: "",
		category: ALL,
		language: ALL,
		license: ALL,
		owner: "",
		visibility: "all",
	},
	isLoading: false,
	isLoadingAll: false,
	error: null,
	loadManifest: async () => {
		if (get().isLoading) return;
		set({ isLoading: true, error: null });
		try {
			const manifest = await fetchJson<CatalogManifest>("./data/catalog.json");
			document.title = manifest.seo?.title ?? manifest.title;
			set({ manifest, records: [] });
			// Render the first batch while the rest of the catalog downloads.
			for (let start = 1; start <= manifest.chunkCount; ) {
				const count =
					start === 1
						? Math.min(INITIAL_CHUNKS, manifest.chunkCount)
						: manifest.chunkCount - start + 1;
				const chunks = await Promise.all(
					Array.from({ length: count }, (_, i) =>
						fetchJson<{ items: ClassifiedStarRecord[] }>(chunkPath(start + i)),
					),
				);
				start += count;
				set((state) => ({
					records: state.records.concat(chunks.flatMap((chunk) => chunk.items)),
					isLoadingAll: start <= manifest.chunkCount,
				}));
			}
		} catch (error) {
			set({
				error:
					error instanceof Error ? error.message : "Unable to load catalog.",
			});
		} finally {
			set({ isLoading: false, isLoadingAll: false });
		}
	},
	setFilter: (key, value) =>
		set((state) => ({ filters: { ...state.filters, [key]: value } })),
}));
