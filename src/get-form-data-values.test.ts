import { suite } from "uvu";
import * as assert from "uvu/assert";

import { createFormData } from "./create-form-data.ts";
import { getFormDataValues } from "./get-form-data-values.ts";

const test = suite("getFormDataValues");

test("should convert FormData to object", () => {
	const formData = new FormData();
	formData.append("name", "Me");

	const expected = {
		name: "Me",
	};

	assert.equal(getFormDataValues(formData), expected);
});

test("should skip empty fields", () => {
	const formData = new FormData();
	formData.append("name", "Me");
	formData.append("email", "");

	const expected = {
		name: "Me",
	};

	assert.equal(getFormDataValues(formData), expected);
});

test("should handle arrays and objects", () => {
	const formData = new FormData();
	formData.append("name", "Me");
	formData.append("fruits.0", "apple");
	formData.append("fruits.1", "banana");
	formData.append("colors.0.r", "0");
	formData.append("colors.0.g", "0");
	formData.append("colors.0.b", "0");
	formData.append("colors.1.r", "255");
	formData.append("colors.1.g", "255");
	formData.append("colors.1.b", "255");

	const expected = {
		name: "Me",
		fruits: ["apple", "banana"],
		colors: [
			{ r: "0", g: "0", b: "0" },
			{ r: "255", g: "255", b: "255" },
		],
	};

	assert.equal(getFormDataValues(formData), expected);
});

test("round trips indexed fields and collects repeated names, including files", () => {
	const form = createFormData({ items: [{ name: "one" }, { name: "two" }] });
	form.append("items.0.tags", "red");
	form.append("items.0.tags", "");
	form.append("items.0.tags", "blue");
	form.append("$ACTION_id", "ignore");
	form.append("attachments", new File(["a"], "a.txt"));
	form.append("attachments", new File(["b"], "b.txt"));
	const result = getFormDataValues(form);
	assert.equal(result["items"], [{ name: "one", tags: ["red", "blue"] }, { name: "two" }]);
	assert.equal(result["attachments"], form.getAll("attachments"));
});

test("keeps special field names as data", () => {
	const form = new FormData();
	form.append("__proto__.note", "ok");
	const result = getFormDataValues(form);
	assert.is(Object.getPrototypeOf(result), Object.prototype);
	assert.is(Object.hasOwn(result, "__proto__"), true);
	assert.is(result["note"], undefined);
});

test.run();
