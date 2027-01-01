import { pathParent, writeOwn } from "./path.ts";

/**
 * Expand dotted names into nested records and indexed arrays.
 * Repeated names collect values in order. Conflicting paths throw a TypeError.
 */
export function fromDottedEntries(
	entries: Iterable<readonly [string, unknown]>,
): Record<string, unknown> {
	const fields = new Map<string, Array<unknown>>();
	for (const [name, value] of entries) {
		const values = fields.get(name);
		if (values) {
			values.push(value);
		} else {
			fields.set(name, [value]);
		}
	}

	const root = {};
	const containers = new WeakSet<object>();
	for (const [name, values] of fields) {
		const path = name.split(".");
		const parent = pathParent(root, path, containers);
		const key = path[path.length - 1]!;
		if (Object.hasOwn(parent, key)) {
			throw new TypeError(`Conflicting path: ${name}`);
		}
		writeOwn(parent, key, values.length === 1 ? values[0] : values);
	}
	return root;
}
