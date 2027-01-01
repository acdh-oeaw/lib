import { suite } from "uvu";
import * as assert from "uvu/assert";

import { set } from "./set.ts";

const test = suite("set");

test("should set nested object key", () => {
	const obj = {};
	set(obj, "one.two.three", "test");
	assert.equal(obj, { one: { two: { three: "test" } } });
});

test("should set nested object or array key", () => {
	const obj = {};
	set(obj, "one.0.three", "test");
	assert.equal(obj, { one: [{ three: "test" }] });
});

test("should set nested object key with array path segments", () => {
	const obj = {};
	set(obj, ["one", "two", "three"], "test");
	assert.equal(obj, { one: { two: { three: "test" } } });
});

test("should set nested array item", () => {
	const obj = {};
	set(obj, "one.0.0.two", "test");
	assert.equal(obj, { one: [[{ two: "test" }]] });
});

test("should set sparse array item", () => {
	const obj = {};
	set(obj, "one.1.1.two", "test");
	// oxlint-disable-next-line no-sparse-arrays
	assert.equal(obj, { one: [, [, { two: "test" }]] });
});

test("should preserve keys on original object", () => {
	const obj = { one: { other: true } };
	set(obj, ["one", "two", "three"], "test");
	assert.equal(obj, { one: { two: { three: "test" }, other: true } });
});

test("should pass current value to setter function", () => {
	const obj = { one: { two: [1, 2] } };
	set(obj, ["one", "two"], (currentValue: Array<number>) => [...currentValue, 3]);
	assert.equal(obj, { one: { two: [1, 2, 3] } });
});

test("writes special names as own properties and skips inherited updater values", () => {
	const target = {};
	set(target, "__proto__.note", "ok");
	set(target, "constructor.name", "own");
	set(target, "toString", (old: unknown) => old ?? 42);
	assert.is(Object.getPrototypeOf(target), Object.prototype);
	assert.equal(Object.entries(target), [
		["__proto__", { note: "ok" }],
		["constructor", { name: "own" }],
		["toString", 42],
	]);
	assert.throws(() => set(target, [], 1), TypeError);
});

test("bypasses inherited setters while preserving own setters", () => {
	const proto = {
		set value(_: number) {
			throw new Error("inherited setter");
		},
	};
	const target = Object.create(proto) as Record<string, unknown>;
	set(target, "value", 1);
	assert.is(target["value"], 1);
	let written = 0;
	set(
		{
			set value(n: number) {
				written = n;
			},
		},
		"value",
		2,
	);
	assert.is(written, 2);
});

test.run();
