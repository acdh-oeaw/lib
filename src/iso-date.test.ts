import { suite } from "uvu";
import * as assert from "uvu/assert";

import { isoDate } from "./iso-date.ts";

const test = suite("isoDate");

test("should format date as yyyy-mm-dd", () => {
	assert.is(isoDate(new Date(Date.UTC(1978, 8, 26))), "1978-09-26");
});

test("should format dates before 1000 as yyyy-mm-dd", () => {
	assert.is(isoDate(new Date(Date.UTC(978, 8, 26))), "0978-09-26");
});

test("formats extended UTC years and rejects invalid dates", () => {
	assert.is(isoDate(new Date("-000001-01-02T00:00:00Z")), "-000001-01-02");
	assert.throws(() => isoDate(new Date(NaN)), RangeError);
});

test.run();
