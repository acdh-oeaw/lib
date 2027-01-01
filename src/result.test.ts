import { expectTypeOf } from "expect-type";
import { suite } from "uvu";
import * as assert from "uvu/assert";

import { err, isErr, isOk, ok, type Result, result, resultAsync } from "./result.ts";

const test = suite("result");

test("should return result type for sync callbacks", () => {
	const value = "stefan";
	const r = result(() => value);

	if (isOk(r)) {
		assert.is(r.value, value);
		assert.is(r.error, null);
	} else {
		assert.is(r.value, null);
	}
});

test("should return result type for async callbacks", async () => {
	const value = "stefan";
	const r = await resultAsync(() => Promise.resolve(value));

	if (isOk(r)) {
		assert.is(r.value, value);
	} else {
		assert.is(r.value, null);
	}
});

test("distinguishes nullish successes from nullish failures", async () => {
	for (const value of [null, undefined]) {
		assert.ok(isOk(ok(value)));
		assert.ok(isErr(err(value)));
		assert.ok(
			isErr(
				result(() => {
					throw value;
				}),
			),
		);
		assert.ok(isErr(await resultAsync(() => Promise.reject(value))));
	}
});

test("returns a promise even when a promise-producing callback throws immediately", async () => {
	const failure = new Error("sync");
	function load(): Promise<string> {
		throw failure;
	}
	const pending = resultAsync(load);
	expectTypeOf(pending).toEqualTypeOf<Promise<Result<string>>>();
	assert.instance(pending, Promise);
	assert.is((await pending).error, failure);
});

test("assimilates thenables without catch", async () => {
	const value = await resultAsync(() => ({
		then(resolve: (n: number) => void) {
			resolve(42);
		},
	}));
	expectTypeOf(value).toEqualTypeOf<Result<number>>();
	assert.equal(value, ok(42));
});

test("requires resultAsync for asynchronous callbacks", () => {
	// @ts-expect-error use resultAsync for promise-returning callbacks
	result(() => Promise.resolve(1));
	expectTypeOf(result(() => 1)).toEqualTypeOf<Result<number>>();
});

test.run();
