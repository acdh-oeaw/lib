import { suite } from "uvu";
import * as assert from "uvu/assert";

import { get } from "./get.ts";

const test = suite("get");

test("should get value from nested object", () => {
	const obj = { one: { two: { three: "test" } } } as const;
	const result = get(obj, "one.two.three");
	assert.is(result, "test");
});

test("should get value from nested array", () => {
	const obj = { one: [{ two: null }, { three: [{ four: "test" }] }] } as const;
	const result = get(obj, "one.1.three.0.four");
	assert.is(result, "test");
});

test("should return undefined for non-existing paths", () => {
	const obj = { one: { two: { three: "test" } } } as const;
	const result = get(obj, "one.three.four");
	assert.is(result, undefined);
});

test("only traverses own keys and supports literal dots", () => {
	assert.is(get({}, "constructor.name"), undefined);
	assert.is(get({ "one.two": 2 }, ["one.two"]), 2);
	assert.is(get({ one: null }, "one.two"), undefined);
});

test("preserves empty segments and null leaves in both path formats", () => {
	const obj = { "": { nested: { "": null } } };
	assert.is(get(obj, ".nested."), null);
	assert.is(get(obj, ["", "nested", ""]), null);
	assert.is(get(obj, []), obj);
});

test.run();
