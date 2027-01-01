---
"@acdh-oeaw/lib": major
---

- The minimum supported Node.js version is now 26.12.0. This includes fixes for memory leaks in
  `AbortSignal.any()`.
- Use `result(fn)` for synchronous work and `await resultAsync(fn)` for callbacks that can return
  promises. Check `result.ok` instead of comparing `error` with null. Both return caught errors as
  `unknown`. The deprecated `promise` adapter retains `data` and adds `ok`.
- `get`, `set` and `template` use own properties. `set` rejects empty segment lists, and only
  canonical array indices create arrays. Dynamic keys such as `__proto__` are written as data.
  `omit` handles numeric and symbol keys.
- `getFormDataValues` preserves repeated names as arrays and still supports indexed names like
  `items.0.name`. Use `fromDottedEntries` for other entry iterables. Both reject conflicting paths
  in either order.
- `groupBy` and `keyBy` return partial records. `isThenable` narrows to `PromiseLike<unknown>`.
  `isNonEmptyArray` infers the element type from its input and requires an element at index zero.
  `includes` and `isNonEmptyString` avoid excluding valid values on a failed check.
- `isoDate` pads early UTC years, supports extended years and throws on invalid dates. A completed
  timer stays complete, and `singleton` caches nullish results.
