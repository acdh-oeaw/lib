export type Path = string | ReadonlyArray<string | number>;
type Container = Record<string | number, unknown>;

export function segments(path: Path): ReadonlyArray<string | number> {
	return typeof path === "string" ? path.split(".") : path;
}

/** Only canonical array indices, excluding 2^32 - 1, create arrays. */
function isIndex(key: string | number): boolean {
	const index = Number(key);
	return (
		Number.isInteger(index) && index >= 0 && index < 0xffffffff && String(index) === String(key)
	);
}

/** Define new own properties without invoking inherited setters. */
export function writeOwn(obj: object, key: PropertyKey, value: unknown): void {
	if (Object.hasOwn(obj, key)) {
		if (!Reflect.set(obj, key, value)) {
			throw new TypeError(`Cannot write property ${String(key)}`);
		}
		return;
	}
	Object.defineProperty(obj, key, { value, writable: true, enumerable: true, configurable: true });
}

/** During bulk import, only descend into containers we created, never into submitted values. */
export function pathParent(
	root: Container,
	path: ReadonlyArray<string | number>,
	containers?: WeakSet<object>,
): Container {
	let parent = root;
	for (let i = 0; i < path.length - 1; i++) {
		const key = path[i]!;
		const array = isIndex(path[i + 1]!);
		if (!Object.hasOwn(parent, key)) {
			const child = array ? [] : {};
			writeOwn(parent, key, child);
			containers?.add(child);
		}
		const child = parent[key];
		if (
			child == null ||
			typeof child !== "object" ||
			(containers && (!containers.has(child) || Array.isArray(child) !== array))
		) {
			throw new TypeError(`Conflicting path: ${path.join(".")}`);
		}
		parent = child as Container;
	}
	return parent;
}
