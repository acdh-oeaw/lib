import { expectTypeOf } from "expect-type";
import { suite } from "uvu";
import * as assert from "uvu/assert";

import { isNonEmptyArray } from "./is-nonempty-array.ts";

const test = suite("isNonEmptyArray");

test("should return true for non-empty array", () => {
	assert.ok(isNonEmptyArray([1, 2, 3]));
});

test("should return false for empty array", () => {
	assert.not(isNonEmptyArray([]));
});

test("should return false for non-array values", () => {
	assert.not(isNonEmptyArray(new Set()));
});

test("infers elements from the input without trusting a supplied type", () => {
	const input: unknown = [123];
	// @ts-expect-error unknown input provides no evidence of string elements
	isNonEmptyArray<string>(input);
	if (isNonEmptyArray(input)) {
		expectTypeOf(input[0]).toBeUnknown();
	}
	const numbers: ReadonlyArray<number> = [123];
	if (isNonEmptyArray(numbers)) {
		expectTypeOf(numbers[0]).toBeNumber();
	}
});

test("requires a first element even when the array has a positive length", () => {
	const sparse = new Array<string>(2);
	sparse[1] = "second";
	assert.not(isNonEmptyArray(sparse));
	assert.ok(isNonEmptyArray([undefined]));
});

test.run();
