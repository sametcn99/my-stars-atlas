import type { ColumnSizingState } from "@tanstack/react-table";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";

// Keep enough space for each heading. Distribute the remaining pixels by weight.
const minimum: ColumnSizingState = {
	fullName: 165,
	categoryTitle: 108,
	language: 112,
	stargazersCount: 86,
	license: 94,
	createdAt: 102,
	updatedAt: 102,
	starredAt: 102,
	link: 44,
};
const weights: ColumnSizingState = {
	fullName: 188,
	categoryTitle: 85,
	language: 26,
	stargazersCount: 14,
	license: 20,
	createdAt: 18,
	updatedAt: 18,
	starredAt: 18,
	link: 0,
};
const keys = Object.keys(minimum);
const total = (values: ColumnSizingState) =>
	keys.reduce((sum, key) => sum + values[key], 0);
const baseline = total(minimum) + total(weights);
function load(key: string) {
	try {
		const saved = JSON.parse(localStorage.getItem(key) ?? "null");
		if (
			saved &&
			keys.every((k) => Number.isFinite(saved[k]) && saved[k] >= 0) &&
			saved.link === 0 &&
			total(saved) > 0
		)
			return saved as ColumnSizingState;
	} catch {}
	return weights;
}
function distribute(width: number, shares: ColumnSizingState) {
	const free = width - total(minimum);
	const sum = total(shares);
	const sizes: ColumnSizingState = {};
	for (const k of keys)
		sizes[k] = minimum[k] + Math.floor((free * shares[k]) / sum);
	sizes.fullName += width - total(sizes);
	return sizes;
}
export function useColumnWidths(box: RefObject<HTMLDivElement | null>) {
	const [sizes, setSizes] = useState(() => distribute(baseline, weights));
	const storage = useRef("");
	const drag = useRef<{ x: number; initial: ColumnSizingState } | null>(null);
	useLayoutEffect(() => {
		const el = box.current;
		if (!el) return;
		let previous = 0;
		function measure() {
			if (!el?.clientWidth || previous === el.clientWidth) return;
			previous = el.clientWidth;
			drag.current = null;
			storage.current =
				previous < 1100 ? "atlas.widths.narrow" : "atlas.widths.wide";
			setSizes(
				distribute(
					previous < 1100 ? baseline : previous,
					load(storage.current),
				),
			);
		}
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		measure();
		return () => observer.disconnect();
	}, [box]);
	function save(next: ColumnSizingState) {
		const shares = Object.fromEntries(
			keys.map((k) => [k, next[k] - minimum[k]]),
		);
		try {
			localStorage.setItem(storage.current, JSON.stringify(shares));
		} catch {}
	}
	function resize(id: string, initial: ColumnSizingState, delta: number) {
		// Take space from the nearest columns first, stopping at their minimum.
		const next = { ...initial };
		const index = keys.indexOf(id);
		const left = keys.slice(0, index + 1).reverse();
		const right = keys.slice(index + 1, -1);
		const donors = delta > 0 ? right : left;
		const receiver = delta > 0 ? id : right[0];
		let remaining = Math.abs(Math.round(delta));
		for (const key of donors) {
			const amount = Math.min(remaining, initial[key] - minimum[key]);
			next[key] -= amount;
			next[receiver] += amount;
			remaining -= amount;
			if (!remaining) break;
		}
		setSizes(next);
		return next;
	}
	function reset() {
		drag.current = null;
		setSizes(distribute(total(sizes), weights));
		try {
			localStorage.removeItem(storage.current);
		} catch {}
	}
	return { sizes, width: total(sizes), drag, resize, reset, save };
}
