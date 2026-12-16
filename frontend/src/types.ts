export type {
	CatalogCategorySummary,
	CatalogManifest,
	ClassifiedStarRecord,
} from "../../src/types.ts";

export type VisibilityOption = "all" | "active" | "archived";

export type CatalogFilters = {
	query: string;
	category: string;
	language: string;
	license: string;
	owner: string;
	visibility: VisibilityOption;
};
