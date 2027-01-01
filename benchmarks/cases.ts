import {
	fromDottedEntries,
	get,
	getFormDataValues,
	groupBy,
	keyBy,
	omit,
	pick,
	set,
} from "../src/index.ts";

interface Benchmark {
	name: string;
	iterations: number;
	run: (i: number) => number;
}

const rows = Array.from({ length: 1_000 }, (_, i) => ({
	id: `row${i}`,
	category: `group${i % 10}`,
	value: i,
}));
const small = rows.slice(0, 8);
type Row = (typeof rows)[number];
const id = (row: Row) => row.id;
const category = (row: Row) => row.category;

const record = { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8 };
const keys = ["b", "d", "f"] as const;
const large = Object.fromEntries(rows.map((row) => [row.id, row.value]));
const excluded = rows.slice(0, 100).map(id);

const state = { rows };
const paths = rows.map((row) => `rows.${row.value}.value`);
const existing = { rows: [{ value: 0 }] };
const form = new FormData();
for (const row of rows.slice(0, 50)) {
	form.append(`rows.${row.value}.id`, row.id);
	form.append(`rows.${row.value}.value`, String(row.value));
}
const flat = rows.slice(0, 100).map((row) => [row.id, row.value] as const);
const repeated = rows.slice(0, 100).map((row) => ["item.tags", row.id] as const);

// Prepare inputs above. Read a value from each result so the engine has to do the work.
export const cases: Benchmark[] = [
	{ name: "get flat", iterations: 100_000, run: () => get(record, "a") as number },
	{
		name: "get nested",
		iterations: 50_000,
		run: (i) => get(state, paths[i % paths.length]!) as number,
	},
	{
		name: "set flat",
		iterations: 50_000,
		run(i) {
			const target: Record<string, number> = {};
			set(target, "a", i);
			return target["a"]!;
		},
	},
	{
		name: "set new path",
		iterations: 20_000,
		run(i) {
			const target = {};
			set(target, "rows.0.value", i);
			return (target as typeof existing).rows[0]!.value;
		},
	},
	{
		name: "set existing path",
		iterations: 50_000,
		run(i) {
			set(existing, "rows.0.value", i);
			return existing.rows[0]!.value;
		},
	},
	{ name: "pick 3 of 8", iterations: 30_000, run: () => pick(record, keys).b },
	{ name: "omit 3 of 8", iterations: 30_000, run: () => omit(record, keys).a },
	{
		name: "omit 100 of 1000",
		iterations: 100,
		run: () => (omit(large, excluded) as Record<string, number>)["row999"]!,
	},
	{ name: "keyBy 8", iterations: 10_000, run: () => keyBy(small, id)["row7"]!.value },
	{ name: "keyBy 1000", iterations: 100, run: () => keyBy(rows, id)["row999"]!.value },
	{
		name: "groupBy 10 groups",
		iterations: 200,
		run: () => groupBy(rows, category)["group1"]!.length,
	},
	{ name: "groupBy 1000 groups", iterations: 100, run: () => groupBy(rows, id)["row999"]!.length },
	{
		name: "100 flat entries",
		iterations: 500,
		run: () => fromDottedEntries(flat)["row99"] as number,
	},
	{
		name: "100 repeated entries",
		iterations: 2_000,
		run: () => (fromDottedEntries(repeated) as { item: { tags: string[] } }).item.tags.length,
	},
	{
		name: "100 dotted form fields",
		iterations: 150,
		run: () => (getFormDataValues(form) as { rows: Array<{ id: string }> }).rows[49]!.id.length,
	},
];

export function runBatch({ name, run, iterations }: Benchmark): void {
	let total = 0;
	for (let i = 0; i < iterations; i++) {
		total += run(i);
	}
	if (!Number.isFinite(total)) {
		throw new Error(`Invalid benchmark result for ${name}`);
	}
}
