import { useEffect, useMemo } from "react";
import { useCatalogStore } from "../store";
import type { CatalogFilters } from "../types";
import { matches } from "../utils";

export function useCatalogData() {
	const manifest = useCatalogStore((state) => state.manifest);
	const records = useCatalogStore((state) => state.records);
	const filters = useCatalogStore((state) => state.filters);
	const isLoading = useCatalogStore((state) => state.isLoading);
	const isLoadingAll = useCatalogStore((state) => state.isLoadingAll);
	const error = useCatalogStore((state) => state.error);
	const loadManifest = useCatalogStore((state) => state.loadManifest);

	const setFilter = useCatalogStore((state) => state.setFilter);

	useEffect(() => {
		void loadManifest();
	}, [loadManifest]);

	const visibleRecords = useMemo(
		() => records.filter((record) => matches(record, filters)),
		[records, filters],
	);
	const categoryRecords = useMemo(
		() => records.filter((record) => matches(record, filters, ["category"])),
		[records, filters],
	);

	const owners = useMemo(() => {
		const counts = new Map<string, number>();
		for (const { owner } of records)
			counts.set(owner, (counts.get(owner) ?? 0) + 1);
		return [...counts].sort(([a], [b]) => a.localeCompare(b));
	}, [records]);
	const filterOptions = (key: "language" | "license") =>
		Array.from(new Set(records.map((record) => record[key] ?? "__none__")))
			.sort()
			.map((value) => ({
				value,
				label: value === "__none__" ? `No ${key}` : value,
			}));

	const updateFilter = <T extends keyof CatalogFilters>(
		key: T,
		value: CatalogFilters[T],
	) => setFilter(key, value);

	return {
		owners,
		manifest,
		filters,
		visibleRecords,
		categoryRecords,
		categories: manifest?.categories ?? [],
		isLoading,
		isLoadingAll,
		error,
		loadManifest,
		filterOptions,
		updateFilter,
	};
}
