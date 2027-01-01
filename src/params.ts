import type { Nullable, Primitive } from "./types.ts";

type Value = Nullable<Primitive>;
export type Params =
	| ReadonlyArray<readonly [string, Value]>
	| Record<string, Value | ReadonlyArray<Value>>;

/** Preserve duplicate tuples and array values, but replace scalar record entries. */
export function applyParams(target: Headers | URLSearchParams, params: Params): void {
	if (Array.isArray(params)) {
		for (const [key, value] of params) {
			if (value != null) {
				target.append(key, String(value));
			}
		}
		return;
	}

	for (const [key, value] of Object.entries(params)) {
		if (Array.isArray(value)) {
			for (const item of value) {
				if (item != null) {
					target.append(key, String(item));
				}
			}
		} else if (value != null) {
			target.set(key, String(value));
		}
	}
}
