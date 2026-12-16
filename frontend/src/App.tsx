import { Orbit } from "lucide-react";
import { useState } from "react";
import { CatalogControls } from "./components/CatalogControls";
import { RepositoryTable } from "./components/RepositoryTable";
import { useCatalogData } from "./hooks/useCatalogData";
import { useCatalogStore } from "./store";
import { formatDate, formatNumber } from "./utils";

const defaultSort = [{ id: "starredAt", desc: true }];
export function App() {
	const catalog = useCatalogData();
	const {
		manifest,
		isLoading,
		isLoadingAll,
		error,
		loadManifest,
		visibleRecords,
	} = catalog;
	const [sorting, setSorting] = useState(defaultSort);
	const [compact, setCompact] = useState(false);
	const reset = () => {
		useCatalogStore.setState({
			filters: useCatalogStore.getInitialState().filters,
		});
		setSorting(defaultSort);
	};
	return (
		<main>
			<header>
				<a
					aria-label="My Stars Atlas · GitHub profile"
					className="brand"
					href={
						manifest?.seo?.profileUrl ??
						(manifest ? `https://github.com/${manifest.username}` : undefined)
					}
					target="_blank"
					rel="noreferrer"
					title={
						manifest
							? `@${manifest.username} · Updated ${formatDate(manifest.generatedAt)}`
							: undefined
					}
				>
					<Orbit className="logo" />
					<h1>{manifest?.seo?.heroTitle ?? "My Stars Atlas"}</h1>
					{manifest && (
						<b>{isLoadingAll ? "…" : formatNumber(manifest.total)}</b>
					)}
				</a>
				<CatalogControls
					catalog={catalog}
					sorting={sorting}
					onSort={setSorting}
					compact={compact}
					onCompact={() => setCompact(!compact)}
					reset={reset}
				/>
			</header>
			{error ? (
				<section role="alert">
					<h2>Catalog unavailable</h2>
					{error}
					<button
						type="button"
						className="primary"
						onClick={() => void loadManifest()}
					>
						Try again
					</button>
				</section>
			) : visibleRecords.length ? (
				<RepositoryTable
					data={visibleRecords}
					sorting={sorting}
					onSort={setSorting}
					compact={compact}
				/>
			) : (
				<section role="status">
					{!manifest || isLoading || isLoadingAll ? (
						"Loading repositories…"
					) : (
						<>
							<h2>No repositories matched</h2>
							<button type="button" className="primary" onClick={reset}>
								Reset filters
							</button>
						</>
					)}
				</section>
			)}
		</main>
	);
}
