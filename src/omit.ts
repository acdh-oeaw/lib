export function omit<T extends object, K extends keyof T>(
	obj: T,
	keys: ReadonlyArray<K>,
): Omit<T, K> {
	const copy = { ...obj };
	for (const key of keys) {
		Reflect.deleteProperty(copy, key);
	}
	return copy;
}
