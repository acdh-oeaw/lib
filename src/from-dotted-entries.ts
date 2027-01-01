import { pathParent } from "./path.ts";
import { writeOwn } from "./write-own.ts";

/**
 * Expand dotted names into nested records and indexed arrays.
 * Repeated names collect values in order. Conflicting paths throw a TypeError.
 */
export function fromDottedEntries(
	entries: Iterable<readonly [string, unknown]>,
): Record<string, unknown> {
	const { data, append } = createDottedRecord();
	for (const [name, value] of entries) {
		append(name, value);
	}
	return data;
}

interface DottedRecord {
	data: Record<string, unknown>;
	append: (name: string, value: unknown) => void;
}

/** Share one-pass construction between entry iterables and FormData.forEach. */
export function createDottedRecord(): DottedRecord {
	const data: Record<string, unknown> = {};
	// Flat, unique names need neither collection.
	let containers: Set<object> | undefined;
	let repeated: Map<string, Array<unknown>> | undefined;

	function append(name: string, value: unknown) {
		const values = repeated?.get(name);
		if (values) {
			values.push(value);
			return;
		}

		let parent = data;
		let key = name;
		if (name.includes(".")) {
			const path = name.split(".");
			containers ??= new Set();
			parent = pathParent(data, path, containers);
			key = path[path.length - 1]!;
		}

		if (!Object.hasOwn(parent, key)) {
			writeOwn(parent, key, value);
			return;
		}

		// Reject "user" after "user.name", but collect a second "user" value.
		const first = parent[key];
		if (typeof first === "object" && first !== null && containers?.has(first)) {
			throw new TypeError(`Conflicting path: ${name}`);
		}

		/** A supplied array is a single value. Only append to arrays created for repeats. */
		const list = [first, value];
		repeated ??= new Map();
		repeated.set(name, list);
		parent[key] = list;
	}

	return { data, append };
}
