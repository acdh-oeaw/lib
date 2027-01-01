import { type Path, pathParent } from "./path.ts";
import { writeOwn } from "./write-own.ts";

export function set(obj: Record<number | string, unknown>, path: Path, value: unknown): void {
	if (typeof path === "string" && !path.includes(".")) {
		setValue(obj, path, value);
		return;
	}
	const keys = typeof path === "string" ? path.split(".") : path;
	if (keys.length === 0) {
		throw new TypeError("Expected a non-empty path.");
	}
	const parent = pathParent(obj, keys);
	setValue(parent, keys[keys.length - 1]!, value);
}

function setValue(parent: Record<string | number, unknown>, key: string | number, value: unknown) {
	if (typeof value === "function") {
		value = value(Object.hasOwn(parent, key) ? parent[key] : undefined);
	}
	writeOwn(parent, key, value);
}
