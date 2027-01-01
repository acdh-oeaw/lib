import { expectTypeOf } from "expect-type";
import { suite } from "uvu";
import * as assert from "uvu/assert";

import { isThenable } from "./is-thenable.ts";

const test = suite("isThenable");

test("should return true for thenables", () => {
	assert.ok(isThenable(Promise.resolve("stefan")));
});

test("should return false for non-thenables", () => {
	assert.not.ok(isThenable("stefan"));
});

test("accepts thenables without promising catch or finally", () => {
	const value: unknown = { then: () => undefined };
	assert.ok(isThenable(value));
	if (isThenable(value)) {
		expectTypeOf(value).toEqualTypeOf<PromiseLike<unknown>>();
	}
});

test.run();
