export function keyBy<T extends object, K extends number | string>(
	values: ReadonlyArray<T>,
	key: (value: T) => K,
): Partial<Record<K, T>> {
	const map: Partial<Record<K, T>> = Object.create(null);
	values.forEach((value) => {
		map[key(value)] = value;
	});
	/** Populate without inherited setters, then return an ordinary object. */
	return Object.setPrototypeOf(map, Object.prototype);
}

export function keyByToMap<T extends object, K>(
	values: ReadonlyArray<T>,
	key: (value: T) => K,
): Map<K, T> {
	const map = new Map<K, T>();

	values.forEach((value) => {
		const id = key(value);
		map.set(id, value);
	});

	return map;
}
