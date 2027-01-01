function forEachKey<T, K>(
	values: ReadonlyArray<T>,
	keys: (value: T) => Array<K> | K,
	add: (id: K, value: T) => void,
) {
	values.forEach((value) => {
		const ids = keys(value);
		if (Array.isArray(ids)) {
			ids.forEach((id) => add(id, value));
		} else {
			add(ids, value);
		}
	});
}

export function groupBy<T extends object, K extends number | string>(
	values: ReadonlyArray<T>,
	keys: (value: T) => Array<K> | K,
): Partial<Record<K, Array<T>>> {
	const groups: Partial<Record<K, Array<T>>> = Object.create(null);
	forEachKey(values, keys, (id, value) => {
		const group = groups[id];
		if (group) {
			group.push(value);
		} else {
			groups[id] = [value];
		}
	});
	/** Populate without inherited setters, then return an ordinary object. */
	return Object.setPrototypeOf(groups, Object.prototype);
}

export function groupByToMap<T extends object, K>(
	values: ReadonlyArray<T>,
	keys: (value: T) => Array<K> | K,
): Map<K, Array<T>> {
	const groups = new Map<K, Array<T>>();
	forEachKey(values, keys, (id, value) => {
		const group = groups.get(id);
		if (group) {
			group.push(value);
		} else {
			groups.set(id, [value]);
		}
	});
	return groups;
}
