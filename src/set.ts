import { type Path, pathParent, segments, writeOwn } from "./path.ts";

export function set(obj: Record<number | string, unknown>, path: Path, value: unknown): void {
	const keys = segments(path);
	if (keys.length === 0) {
		throw new TypeError("Expected a non-empty path.");
	}
	const parent = pathParent(obj, keys);
	const key = keys[keys.length - 1]!;
	if (typeof value === "function") {
		value = value(Object.hasOwn(parent, key) ? parent[key] : undefined);
	}
	writeOwn(parent, key, value);
}
