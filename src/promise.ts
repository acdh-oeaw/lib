import { resultAsync } from "./result.ts";

/** @deprecated Use resultAsync and read value instead of data. */
export async function promise<T>(
	fn: () => T,
): Promise<
	{ ok: true; data: Awaited<T>; error: null } | { ok: false; data: null; error: unknown }
> {
	const result = await resultAsync(fn);
	return result.ok
		? { ok: true, data: result.value, error: null }
		: { ok: false, data: null, error: result.error };
}
