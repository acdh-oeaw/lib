import { suite } from "uvu";
import * as assert from "uvu/assert";

import { omit } from "./omit.ts";

const test = suite("omit");

test("should omit keys", () => {
	const value = { one: 1, two: 2, three: 3 };
	const expected = { two: 2 };

	assert.equal(omit(value, ["one", "three"]), expected);
});

test("omits numeric and symbol keys without losing retained symbols", () => {
	const keep = Symbol();
	const remove = Symbol();
	const source = { 1: "one", [keep]: 2, [remove]: 3, ["__proto__"]: 4 };
	const copy = omit(source, [1, remove]);
	assert.is(copy[keep], 2);
	assert.is(Object.hasOwn(copy, remove), false);
	assert.is(Object.hasOwn(copy, 1), false);
	assert.is(Object.hasOwn(copy, "__proto__"), true);
	assert.is(source[1], "one");
});

test.run();
