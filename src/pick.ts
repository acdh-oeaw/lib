import { writeOwn } from "./write-own.ts";

export function pick<T extends object, K extends keyof T>(
	obj: T,
	keys: ReadonlyArray<K>,
): Pick<T, K> {
	const copy = {} as Pick<T, K>;
	for (const key of keys) {
		if (Object.hasOwn(obj, key)) {
			writeOwn(copy, key, obj[key]);
		}
	}
	return copy;
}
