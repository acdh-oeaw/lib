import { assert } from "./assert.ts";
import type { Fn, TimerId } from "./types.ts";

export function createTimer(
	callback: Fn,
	delay: number,
): { pause: () => void; resume: () => void } {
	assert(Number.isSafeInteger(delay) && delay > 0, "Delay must be positive integer.");

	let completed = false;
	let timer: TimerId | null = setTimeout(fire, delay);

	let startedAt = performance.now();
	let remaining = delay;

	function fire() {
		completed = true;
		timer = null;
		callback();
	}

	function pause() {
		if (timer === null) {
			return;
		}

		clearTimeout(timer);
		timer = null;
		remaining -= performance.now() - startedAt;
	}

	function resume() {
		if (completed || timer !== null) {
			return;
		}

		timer = setTimeout(fire, remaining);
		startedAt = performance.now();
	}

	return { pause, resume };
}
