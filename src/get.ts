import type { Path } from "./path.ts";

/**
 * To get better types, install `type-fest` and use the `Get` and `Paths` types:
 *
 * ```ts
 * import { get as _get } from '@acdh-oeaw/lib';
 * import type { Get } from "type-fest";
 *
 * const get = _get as <BaseType, Path extends Array<string> | string>(obj: BaseType, path: Path) => Get<BaseType, Path>
 * ```
 */
export function get(obj: Record<number | string, unknown>, path: Path): unknown {
	if (typeof path === "string") {
		return getDotted(obj, path);
	}

	let current: unknown = obj;
	for (const key of path) {
		if (current == null) {
			return undefined;
		}
		current = readOwn(current, key);
	}
	return current;
}

/** Scan one segment at a time so lookups can stop early without allocating a split array. */
function getDotted(obj: object, path: string): unknown {
	let current: unknown = obj;
	let start = 0;
	let dot = path.indexOf(".");
	while (dot !== -1) {
		current = readOwn(current, path.slice(start, dot));
		if (current == null) {
			return undefined;
		}
		start = dot + 1;
		dot = path.indexOf(".", start);
	}

	return readOwn(current, path.slice(start));
}

function readOwn(obj: unknown, key: string | number): unknown {
	return obj != null && Object.hasOwn(obj, key)
		? (obj as Record<string | number, unknown>)[key]
		: undefined;
}
