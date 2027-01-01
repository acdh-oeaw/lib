import { PerformanceObserver } from "node:perf_hooks";
import { setImmediate } from "node:timers/promises";
import { getHeapStatistics } from "node:v8";

import { cases, runBatch } from "./cases.ts";

if (!global.gc || getHeapStatistics().total_allocated_bytes == null) {
	throw new Error("Use pnpm bench:gc with Node 26 and --expose-gc.");
}

console.log(`Node ${process.version}`);
const batches = 10;
const results = [];
for (const benchmark of cases) {
	for (let i = 0; i < 3; i++) {
		runBatch(benchmark);
	}

	global.gc();
	await setImmediate();

	let collections = 0;
	const observer = new PerformanceObserver((list) => {
		collections += list.getEntries().length;
	});
	observer.observe({ entryTypes: ["gc"] });

	const before = getHeapStatistics().total_allocated_bytes;
	for (let i = 0; i < batches; i++) {
		runBatch(benchmark);
	}
	const allocated = getHeapStatistics().total_allocated_bytes - before;

	// V8 delivers GC events after the synchronous workload returns to the event loop.
	await setImmediate();
	collections += observer.takeRecords().length;
	observer.disconnect();

	const calls = benchmark.iterations * batches;
	results.push({
		name: benchmark.name,
		calls,
		"bytes/op": Math.round(allocated / calls),
		collections,
	});
}
console.table(results);
