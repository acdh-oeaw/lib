import { writeOwn } from "./write-own.ts";

export type Path = string | ReadonlyArray<string | number>;

type Container = Record<string | number, unknown>;

/** Only canonical array indices, excluding 2^32 - 1, create arrays. */
function isIndex(key: string | number): boolean {
	const index = Number(key);
	return (
		Number.isInteger(index) && index >= 0 && index < 0xffffffff && String(index) === String(key)
	);
}

/** Find or create the parent of the last segment. Bulk imports track which containers they own. */
export function pathParent(
	root: Container,
	path: ReadonlyArray<string | number>,
	containers?: Set<object>,
): Container {
	let parent = root;
	for (let i = 0; i < path.length - 1; i++) {
		const key = path[i]!;
		const next = path[i + 1]!;

		if (!Object.hasOwn(parent, key)) {
			const child = isIndex(next) ? [] : {};
			writeOwn(parent, key, child);
			containers?.add(child);
			parent = child as Container;
			continue;
		}

		const child = parent[key];
		if (child == null || typeof child !== "object") {
			throw new TypeError(`Conflicting path: ${path.join(".")}`);
		}

		// Form fields cannot extend a submitted value or mix indexed and named children.
		if (containers && (!containers.has(child) || Array.isArray(child) !== isIndex(next))) {
			throw new TypeError(`Conflicting path: ${path.join(".")}`);
		}
		parent = child as Container;
	}
	return parent;
}
