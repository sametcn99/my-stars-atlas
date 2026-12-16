import type { CatalogFilters, ClassifiedStarRecord } from "./types";

export const formatNumber = (value: number): string =>
	new Intl.NumberFormat().format(value);

export const formatDate = (value: string | null): string =>
	value
		? new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" })
		: "Unknown";

export function matches(
	record: ClassifiedStarRecord,
	filters: CatalogFilters,
	excluded: string[] = [],
): boolean {
	if (filters.owner && record.owner !== filters.owner) return false;
	const query = filters.query.trim().toLowerCase();
	if (
		!excluded.includes("category") &&
		filters.category !== "all" &&
		record.category !== filters.category
	) {
		return false;
	}
	if (
		!excluded.includes("visibility") &&
		filters.visibility === "active" &&
		record.archived
	) {
		return false;
	}
	if (
		!excluded.includes("visibility") &&
		filters.visibility === "archived" &&
		!record.archived
	) {
		return false;
	}
	if (
		!excluded.includes("language") &&
		filters.language !== "all" &&
		(record.language ?? "__none__") !== filters.language
	) {
		return false;
	}
	if (
		!excluded.includes("license") &&
		filters.license !== "all" &&
		(record.license ?? "__none__") !== filters.license
	) {
		return false;
	}
	if (
		!excluded.includes("query") &&
		query &&
		![
			record.fullName,
			record.description ?? "",
			record.language ?? "",
			record.categoryTitle,
			record.license ?? "",
			...record.topics,
		]
			.join(" ")
			.toLowerCase()
			.includes(query)
	) {
		return false;
	}
	return true;
}
