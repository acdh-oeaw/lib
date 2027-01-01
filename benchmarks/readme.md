# Object utility benchmarks

Run these commands from the repository root after installing dependencies.

| Command          | Measurement                                                                      |
| ---------------- | -------------------------------------------------------------------------------- |
| `pnpm bench`     | Node throughput and time per call                                                |
| `pnpm bench:bun` | The same workloads using a locally installed Bun                                 |
| `pnpm bench:gc`  | Estimated V8 heap bytes allocated per call and GC events per workload on Node 26 |

The runners import the TypeScript source directly. They use the same inputs and iteration counts in
[cases.ts](./cases.ts). Each case warms up for three batches. The throughput runners report the
median of nine timed batches. The allocation runner forces a collection before measuring ten
batches, then counts GC events during the run. The initial forced collection is excluded.

Allocation includes the result, temporary objects and some measurement overhead. The engine can
eliminate temporary objects when only a field is read. The counter measures the volume allocated on
the V8 heap. It cannot tell you how much memory remains live or how much native memory a runtime
uses. A lower allocation rate can still coincide with more collections as V8 adjusts the heap.

For comparisons, use the same machine, runtime version and cases on both revisions. Run one command
at a time, repeat it, and compare the workloads that matter to your application. These benchmarks
are opt-in and have no pass/fail thresholds.
