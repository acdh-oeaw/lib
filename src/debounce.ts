import { assert } from "./assert.ts";
import type { Fn, TimerId } from "./types.ts";

export function debounce<TParams extends Array<unknown>, TThisContext>(
	callback: Fn<TParams, void, TThisContext>,
	delay: number,
): Fn<TParams, void, TThisContext> {
	assert(Number.isSafeInteger(delay) && delay > 0, "Delay must be positive integer.");

	let timer: TimerId | null = null;
	let lastCalledTimestamp: number;

	let context: TThisContext;
	let args: TParams;

	function invoke() {
		const delta = performance.now() - lastCalledTimestamp;

		if (delta < delay) {
			timer = setTimeout(invoke, delay - delta);
		} else {
			timer = null;
			callback.apply(context, args);
		}
	}

	return function (this: TThisContext, ...params: TParams) {
		lastCalledTimestamp = performance.now();

		// oxlint-disable-next-line typescript/no-this-alias
		context = this;
		args = params;

		if (timer == null) {
			timer = setTimeout(invoke, delay);
		}
	};
}
