import { expectTypeOf } from "expect-type";
import { suite } from "uvu";

import { includes } from "./includes.ts";

const test = suite("includes");

test("should have no type errors when value is a supertype of values", () => {
	const values = ["one", "two"] as const;
	const value = "one" as string;
	// @ts-expect-error `Array.prototype.includes` does not know about supertypes.
	values.includes(value);
	includes(values, value);
});

test("should have type error when value is not a supertype of values", () => {
	const values = ["one", "two"] as const;
	const value = 1;
	// @ts-expect-error Error is expected.
	includes(values, value);
});

test("narrows a match and keeps absent members possible", () => {
	function check(value: "a" | "b" | "c") {
		const values: Array<"a" | "b"> = ["a"];
		if (includes(values, value)) {
			expectTypeOf(value).toExtend<"a" | "b">();
		} else {
			expectTypeOf(value).toEqualTypeOf<"a" | "b" | "c">();
		}
	}
	check("a");
	check("b");
});

test.run();
