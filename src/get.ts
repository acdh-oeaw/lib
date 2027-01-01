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
	let current: unknown = obj;
	if (typeof path === "string") {
		let start = 0;
		let end = path.indexOf(".");
		while (end !== -1) {
			current = readOwn(current, path.slice(start, end));
			if (current == null) {
				return undefined;
			}
			start = end + 1;
			end = path.indexOf(".", start);
		}
		return readOwn(current, path.slice(start));
	}
	for (const key of path) {
		if (current == null) {
			return undefined;
		}
		current = readOwn(current, key);
	}
	return current;
}

function readOwn(obj: unknown, key: string | number): unknown {
	return obj != null && Object.hasOwn(obj, key)
		? (obj as Record<string | number, unknown>)[key]
		: undefined;
}
