export function pick<T extends object, K extends keyof T>(
	obj: T,
	keys: ReadonlyArray<K>,
): Pick<T, K> {
	return Object.fromEntries(
		keys.filter((key) => Object.hasOwn(obj, key)).map((key) => [key, obj[key]]),
	) as Pick<T, K>;
}
