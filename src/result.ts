export interface Ok<T> {
	ok: true;
	value: T;
	error: null;
}

export interface Err<E> {
	ok: false;
	value: null;
	error: E;
}

export type Result<T, E = unknown> = Ok<T> | Err<E>;

export function ok<T>(value: T): Ok<T> {
	return { ok: true, value, error: null };
}

export function err<E>(error: E): Err<E> {
	return { ok: false, value: null, error };
}

export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
	return result.ok;
}

export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
	return !result.ok;
}

export type MaybePromise<T> = T | Promise<T>;

/** Capture a synchronous throw. Use resultAsync for callbacks that can return a promise. */
export function result<T>(
	fn: () => T extends { then: (...args: never[]) => unknown } ? never : T,
): Result<T> {
	try {
		return ok(fn());
	} catch (error) {
		return err(error);
	}
}

/** Capture both synchronous throws and rejections, including those from thenables. */
export async function resultAsync<T>(fn: () => T): Promise<Result<Awaited<T>>> {
	try {
		return ok(await fn());
	} catch (error) {
		return err(error);
	}
}
