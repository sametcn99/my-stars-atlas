import type { SortingState } from "@tanstack/react-table";
import { AlignJustify, ListFilter, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import type { useCatalogData } from "../hooks/useCatalogData";
import type { VisibilityOption } from "../types";
import { sortFields } from "./RepositoryTable";

type Props = {
	catalog: ReturnType<typeof useCatalogData>;
	sorting: SortingState;
	onSort: (value: SortingState) => void;
	compact: boolean;
	onCompact: () => void;
	reset: () => void;
};
export function CatalogControls({
	catalog,
	sorting,
	onSort,
	compact,
	onCompact,
	reset,
}: Props) {
	const { filters, updateFilter, categoryRecords, categories, filterOptions } =
		catalog;
	const [expanded, setExpanded] = useState(false);
	const counts = new Map<string, number>();
	for (const r of categoryRecords)
		counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
	const active =
		[
			filters.category,
			filters.language,
			filters.license,
			filters.visibility,
		].filter((v) => v !== "all").length + Number(Boolean(filters.owner));
	const category = (
		<select
			data-active={filters.category !== "all"}
			aria-label="Category"
			value={filters.category}
			onChange={(e) => updateFilter("category", e.target.value)}
		>
			<option value="all">Category</option>
			{categories.map((c) => (
				<option key={c.id} value={c.id}>
					{c.title} ({counts.get(c.id) ?? 0})
				</option>
			))}
		</select>
	);
	const field = (key: "language" | "license") => (
		<select
			data-active={filters[key] !== "all"}
			aria-label={key === "language" ? "Language" : "License"}
			value={filters[key]}
			onChange={(e) => updateFilter(key, e.target.value)}
		>
			<option value="all">{key === "language" ? "Language" : "License"}</option>
			{filterOptions(key).map((o) => (
				<option key={o.value} value={o.value}>
					{o.label}
				</option>
			))}
		</select>
	);
	return (
		<div className="controls">
			<label className="search">
				<Search />
				<input
					type="search"
					aria-label="Search repositories"
					placeholder="Search repositories…"
					value={filters.query}
					onChange={(e) => updateFilter("query", e.target.value)}
				/>
			</label>
			<button
				type="button"
				className="control toggle"
				aria-label="Filters and sorting"
				aria-controls="filters"
				aria-expanded={expanded}
				onClick={() => setExpanded(!expanded)}
			>
				<ListFilter />
				{active > 0 && <b>{active}</b>}
			</button>
			<div id="filters" className={expanded ? "filters expanded" : "filters"}>
				<select
					aria-label="Owner"
					title={filters.owner || "Owner"}
					data-active={!!filters.owner}
					value={filters.owner}
					onChange={(e) => updateFilter("owner", e.target.value)}
				>
					<option value="">Owner</option>
					{catalog.owners.map(([name, count]) => (
						<option key={name} value={name}>
							{name} ({count})
						</option>
					))}
				</select>
				{category}
				{field("language")}
				{field("license")}
				<select
					aria-label="Status"
					data-active={filters.visibility !== "all"}
					value={filters.visibility}
					onChange={(e) =>
						updateFilter("visibility", e.target.value as VisibilityOption)
					}
				>
					<option value="all">Status</option>
					<option value="active">Active</option>
					<option value="archived">Archived</option>
				</select>
				<select
					aria-label="Sort by"
					value={sorting[0].id + (sorting[0].desc ? "-desc" : "-asc")}
					onChange={(e) => {
						const [id, order] = e.target.value.split("-");
						onSort([{ id, desc: order === "desc" }]);
					}}
				>
					{Object.entries(sortFields).map(([id, label]) => (
						<optgroup key={id} label={label}>
							<option value={`${id}-desc`}>{label} ↓</option>
							<option value={`${id}-asc`}>{label} ↑</option>
						</optgroup>
					))}
				</select>
			</div>
			<button
				type="button"
				className="control"
				title="Compact rows"
				aria-pressed={compact}
				onClick={onCompact}
			>
				<AlignJustify />
			</button>
			<button
				type="button"
				className="control"
				title="Reset filters and sorting"
				onClick={reset}
			>
				<RotateCcw />
			</button>
		</div>
	);
}
