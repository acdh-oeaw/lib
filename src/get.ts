import { type Path, segments } from "./path.ts";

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
	for (const key of segments(path)) {
		if (current == null || !Object.hasOwn(current, key)) {
			return undefined;
		}
		current = (current as Record<string | number, unknown>)[key];
	}
	return current;
}
