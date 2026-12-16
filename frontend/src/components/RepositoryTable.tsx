import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type OnChangeFn,
	type SortingState,
	useReactTable,
} from "@tanstack/react-table";
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	ArrowUpRight,
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
	Star,
	X,
} from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useColumnWidths } from "../hooks/useColumnWidths";
import { useCatalogStore } from "../store";
import type { ClassifiedStarRecord as Repo } from "../types";
import { formatDate, formatNumber } from "../utils";
export const sortFields = {
	fullName: "Repository",
	categoryTitle: "Category",
	language: "Language",
	stargazersCount: "Stars",
	license: "License",
	createdAt: "Created",
	updatedAt: "Updated",
	starredAt: "Starred",
};
const colors: Record<string, string> = {
	Go: "#00add8",
	Rust: "#dea584",
	Python: "#518acf",
	JavaScript: "#f1e05a",
	TypeScript: "#398be4",
	Java: "#da8439",
	Lean: "#b398eb",
	Shell: "#89e051",
	"C++": "#f34b7d",
};
const short = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const palette = [
	"#ada0ff",
	"#81c1ff",
	"#eea4cc",
	"#75d5bc",
	"#ecb17e",
	"#b6d689",
];
function tint(s: string) {
	return palette[
		Array.from(s).reduce((n, c) => n + c.charCodeAt(0), 0) % palette.length
	];
}
function OwnerAvatar({ owner, ownerType }: Pick<Repo, "owner" | "ownerType">) {
	const selected = useCatalogStore((state) => state.filters.owner === owner);
	const setFilter = useCatalogStore((state) => state.setFilter);
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);
	return (
		<button
			type="button"
			aria-pressed={selected}
			title={selected ? "Clear owner filter" : `Filter by ${owner}`}
			onClick={() => setFilter("owner", selected ? "" : owner)}
			className="avatar"
			data-owner-type={ownerType}
			style={{ color: tint(owner) }}
		>
			{status !== "ready" && owner[0].toUpperCase()}
			{status !== "error" && (
				<img
					src={`https://github.com/${encodeURIComponent(owner)}.png?size=80`}
					alt=""
					width={34}
					height={34}
					decoding="async"
					referrerPolicy="no-referrer"
					onLoad={() => setStatus("ready")}
					onError={() => setStatus("error")}
					style={{ opacity: status === "ready" ? 1 : 0 }}
				/>
			)}
		</button>
	);
}
function Repository({ repo: r }: { repo: Repo }) {
	const dialog = useRef<HTMLDialogElement>(null);
	return (
		<>
			<div className="repo-cell">
				<OwnerAvatar key={r.owner} owner={r.owner} ownerType={r.ownerType} />
				<button
					className="repo"
					type="button"
					onClick={() => dialog.current?.showModal()}
					title={r.fullName}
				>
					<span className="summary">
						<span className="name">
							<span>{r.owner} / </span>
							{r.name}
						</span>
						<span className="description">
							{r.archived ? "Archived · " : ""}
							{r.description || "No description"}
						</span>
					</span>
				</button>
			</div>
			<dialog ref={dialog} aria-label={r.fullName}>
				<div className="line">
					<h2>{r.fullName}</h2>
					<button
						type="button"
						title="Close"
						onClick={() => dialog.current?.close()}
					>
						<X />
					</button>
				</div>
				<p>{r.description}</p>
				<dl>
					{Object.entries({
						Category: r.categoryTitle,
						Language: r.language,
						License: r.license,
						Stars: formatNumber(r.stargazersCount),
						Created: formatDate(r.createdAt),
						Starred: formatDate(r.starredAt),
						Updated: formatDate(r.updatedAt),
						Status:
							(r.archived ? "Archived" : "Active") + (r.fork ? " · Fork" : ""),
					}).map(([key, value]) => (
						<div key={key} className="line">
							<dt>{key}</dt>
							<dd>{value || "—"}</dd>
						</div>
					))}
				</dl>
				<div className="topics">
					{r.topics.map((t) => (
						<span key={t}>{t}</span>
					))}
				</div>
				<a className="primary" href={r.url} target="_blank" rel="noreferrer">
					Open on GitHub <ArrowUpRight />
				</a>
			</dialog>
		</>
	);
}
const columns: ColumnDef<Repo>[] = [
	{
		accessorKey: "fullName",
		header: sortFields.fullName,
		cell: ({ row }) => <Repository repo={row.original} />,
	},
	{
		accessorKey: "categoryTitle",
		header: sortFields.categoryTitle,
		cell: ({ row }) => (
			<span className="tag" style={{ color: tint(row.original.category) }}>
				{row.original.categoryTitle}
			</span>
		),
	},
	{
		accessorKey: "language",
		header: sortFields.language,
		cell: ({ row }) => (
			<span className="lang">
				<i
					style={{
						background: colors[row.original.language ?? ""] ?? "#a1a8af",
					}}
				/>
				{row.original.language ?? "—"}
			</span>
		),
	},
	{
		accessorKey: "stargazersCount",
		header: sortFields.stargazersCount,
		cell: ({ row }) => (
			<span
				className="stars"
				title={formatNumber(row.original.stargazersCount)}
			>
				<Star />
				{short.format(row.original.stargazersCount)}
			</span>
		),
	},
	{
		accessorKey: "license",
		header: sortFields.license,
		cell: ({ row }) => row.original.license ?? "—",
	},
	{
		accessorKey: "createdAt",
		header: sortFields.createdAt,
		cell: ({ row }) => formatDate(row.original.createdAt),
	},
	{
		accessorKey: "updatedAt",
		header: sortFields.updatedAt,
		cell: ({ row }) => formatDate(row.original.updatedAt),
	},
	{
		accessorKey: "starredAt",
		header: sortFields.starredAt,
		cell: ({ row }) => formatDate(row.original.starredAt),
	},
	{
		id: "link",
		header: "",
		cell: ({ row }) => (
			<a
				href={row.original.url}
				target="_blank"
				rel="noreferrer"
				title={`Open ${row.original.fullName} on GitHub`}
			>
				<ArrowUpRight />
			</a>
		),
	},
];
type Props = {
	data: Repo[];
	sorting: SortingState;
	onSort: OnChangeFn<SortingState>;
	compact: boolean;
};
export function RepositoryTable({ data, sorting, onSort, compact }: Props) {
	const box = useRef<HTMLDivElement>(null);
	const [height, setHeight] = useState(0);
	const { sizes, width, drag, resize, reset, save } = useColumnWidths(box);
	const table = useReactTable({
		data,
		columns,
		state: { sorting, columnSizing: sizes },
		onSortingChange: onSort,
		enableMultiSort: false,
		enableSortingRemoval: false,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getRowId: (r) => String(r.id),
	});
	useLayoutEffect(() => {
		const el = box.current;
		if (!el) return;
		const measure = () => {
			const available =
				el.clientHeight - (el.querySelector("thead")?.offsetHeight ?? 0) - 1;
			const size = Math.max(1, Math.floor(available / (compact ? 42 : 60)));
			if (table.getState().pagination.pageSize !== size)
				table.setPageSize(size);
			setHeight(Math.max(0, Math.floor((available / size) * 10) / 10));
		};
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		measure();
		return () => observer.disconnect();
	}, [compact, table]);
	const { pageIndex, pageSize } = table.getState().pagination;
	const start = pageIndex * pageSize;
	return (
		<>
			<div ref={box} className={compact ? "grid compact" : "grid"}>
				<table aria-label="Starred repositories" style={{ width }}>
					<thead>
						{table.getHeaderGroups().map((group) => (
							<tr key={group.id}>
								{group.headers.map(({ column, id }) => {
									const order = column.getIsSorted();
									const Icon =
										order === "asc"
											? ArrowUp
											: order === "desc"
												? ArrowDown
												: ArrowUpDown;
									return (
										<th
											key={id}
											className={column.id}
											style={{ width: column.getSize() }}
											aria-sort={
												order
													? order === "asc"
														? "ascending"
														: "descending"
													: undefined
											}
										>
											{column.getCanSort() ? (
												<button
													type="button"
													onClick={column.getToggleSortingHandler()}
												>
													{String(column.columnDef.header)}
													<Icon />
												</button>
											) : (
												<ArrowUpRight aria-label="GitHub link" />
											)}
											{column.id !== "starredAt" && column.id !== "link" && (
												<button
													type="button"
													className="divider"
													aria-label={`Resize ${column.columnDef.header} column`}
													title="Drag or use arrow keys to resize · Double-click to reset widths"
													onPointerDown={(e) => {
														if (e.button !== 0 || !e.isPrimary) return;
														e.currentTarget.setPointerCapture(e.pointerId);
														drag.current = { x: e.clientX, initial: sizes };
													}}
													onPointerMove={(e) => {
														const start = drag.current;
														if (
															start &&
															e.currentTarget.hasPointerCapture(e.pointerId)
														)
															resize(
																column.id,
																start.initial,
																e.clientX - start.x,
															);
													}}
													onPointerUp={(e) => {
														const start = drag.current;
														if (
															start &&
															e.currentTarget.hasPointerCapture(e.pointerId)
														)
															save(
																resize(
																	column.id,
																	start.initial,
																	e.clientX - start.x,
																),
															);
														drag.current = null;
													}}
													onLostPointerCapture={() => {
														drag.current = null;
													}}
													onDoubleClick={reset}
													onKeyDown={(e) => {
														if (
															e.key === "ArrowLeft" ||
															e.key === "ArrowRight"
														) {
															e.preventDefault();
															save(
																resize(
																	column.id,
																	sizes,
																	e.key === "ArrowLeft" ? -10 : 10,
																),
															);
														} else if (e.key === "Home") reset();
													}}
												/>
											)}
										</th>
									);
								})}
							</tr>
						))}
					</thead>
					<tbody>
						{table.getRowModel().rows.map((row) => (
							<tr key={row.id} style={{ height }}>
								{row.getVisibleCells().map((cell) => (
									<td key={cell.id} className={cell.column.id}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<footer>
				<span aria-live="polite">
					{formatNumber(start + 1)}–
					{formatNumber(Math.min(data.length, start + pageSize))} of{" "}
					{formatNumber(data.length)}
					<span className="wide"> repositories</span>
				</span>
				<nav aria-label="Pagination">
					<button
						type="button"
						title="First page"
						disabled={!table.getCanPreviousPage()}
						onClick={() => table.firstPage()}
					>
						<ChevronsLeft />
					</button>
					<button
						type="button"
						title="Previous page"
						disabled={!table.getCanPreviousPage()}
						onClick={() => table.previousPage()}
					>
						<ChevronLeft />
					</button>
					<span className="page-number">
						{pageIndex + 1} / {table.getPageCount()}
					</span>
					<button
						type="button"
						title="Next page"
						disabled={!table.getCanNextPage()}
						onClick={() => table.nextPage()}
					>
						<ChevronRight />
					</button>
					<button
						type="button"
						title="Last page"
						disabled={!table.getCanNextPage()}
						onClick={() => table.lastPage()}
					>
						<ChevronsRight />
					</button>
				</nav>
			</footer>
		</>
	);
}
