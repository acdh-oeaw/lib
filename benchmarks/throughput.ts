import { cases, runBatch } from "./cases.ts";

console.log(process.versions["bun"] ? `Bun ${process.versions["bun"]}` : `Node ${process.version}`);

const results = cases.map((benchmark) => {
	for (let i = 0; i < 3; i++) {
		runBatch(benchmark);
	}

	const samples = Array.from({ length: 9 }, () => {
		const start = performance.now();
		runBatch(benchmark);
		return performance.now() - start;
	});
	samples.sort((a, b) => a - b);
	const median = samples[Math.floor(samples.length / 2)]!;
	return {
		name: benchmark.name,
		"µs/op": ((median * 1_000) / benchmark.iterations).toFixed(3),
		"ops/s": Math.round((benchmark.iterations * 1_000) / median),
	};
});
console.table(results);
