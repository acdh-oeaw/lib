import { suite } from "uvu";
import * as assert from "uvu/assert";

import { fromDottedEntries } from "./from-dotted-entries.ts";

const test = suite("fromDottedEntries");

test("collects repeated values in input order without flattening array values", () => {
	const fields = fromDottedEntries([
		["items.0.tag", ["one"]],
		["items.0.id", 1],
		["items.0.tag", "two"],
	]);
	assert.equal(fields, { items: [{ tag: [["one"], "two"], id: 1 }] });
});

test("rejects conflicting shapes in either order without mutating values", () => {
	const obj = {};
	for (const [left, right] of [
		["user", "user.name"],
		["items.0", "items.name"],
	] as const) {
		assert.throws(
			() =>
				fromDottedEntries([
					[left, obj],
					[right, 1],
				]),
			TypeError,
		);
		assert.throws(
			() =>
				fromDottedEntries([
					[right, 1],
					[left, obj],
				]),
			TypeError,
		);
	}
	assert.equal(obj, {});
});

test("keeps literal property names and only treats canonical indices as array positions", () => {
	for (const key of ["01", "1e5", "-1", " ", "4294967295"]) {
		const fields = fromDottedEntries([[`items.${key}`, false]]);
		assert.equal(fields, { items: { [key]: false } });
	}
});

test("keeps supplied arrays intact across interleaved repetitions", () => {
	const input = [1];
	const record = fromDottedEntries([
		["a.b", input],
		["x", null],
		["a.b", 2],
		["x", 3],
		["a.b", 4],
		["x", 5],
	]);
	assert.equal(record, { a: { b: [[1], 2, 4] }, x: [null, 3, 5] });
	assert.equal(input, [1]);
});

test("rejects descent into repeated values", () => {
	assert.throws(
		() =>
			fromDottedEntries([
				["a", 1],
				["a", 2],
				["a.0", 3],
			]),
		TypeError,
	);
});

test.run();
