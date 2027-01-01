# javascript utility library

## how to install

Node.js users need version 26.12.0 or later.

```bash
npm install @acdh-oeaw/lib
```

## dotted paths and form data

`get` and `set` follow own properties. A string path splits on dots. Pass an array of segments when
a key contains a literal dot. `set` mutates the object and accepts an updater function.

```ts
import { get, set, createFormData, getFormDataValues, fromDottedEntries } from "@acdh-oeaw/lib";

const state = {};
set(state, "items.0.name", "Pear");
set(state, ["meta", "display.name"], "Fruit");
get(state, "items.0.name"); // "Pear"
get(state, ["meta", "display.name"]); // "Fruit"

const form = createFormData({ items: [{ name: "Pear" }] });
form.append("items.0.tags", "green");
form.append("items.0.tags", "ripe");
getFormDataValues(form);
// { items: [{ name: "Pear", tags: ["green", "ripe"] }] }

fromDottedEntries(new URLSearchParams("filter.year=2024&filter.year=2025"));
// { filter: { year: ["2024", "2025"] } }
```

- Use indexed names such as `tags.0` and `tags.1` for an array even when only one value is present.
  Indices can be sparse. Names like `tags.01` and `tags.-1` create object keys.
- Use repeated names for native checkboxes, multi-selects and files. A single entry gives its value.
  Multiple entries with the same name give an array in submission order.
- `getFormDataValues` skips empty strings and React's `$ACTION_` fields. `fromDottedEntries` keeps
  every entry. Both return an object at the root and interpret dots as separators. Mixing `user`
  with `user.name`, or `items.0` with `items.name`, throws a `TypeError`.
- `createFormData` writes indexed names, skips nullish values and converts numbers and booleans to
  strings. Reading a form preserves files and leaves text as strings.

## errors and results

Use `result` for synchronous callbacks and `resultAsync` for anything that can return a promise.
Both capture synchronous throws. `resultAsync` also awaits thenables and captures rejections. Check
`ok` to distinguish success from failure, even when either value is `null` or `undefined`. Caught
errors have type `unknown`.

```ts
import { HttpError, request, result, resultAsync } from "@acdh-oeaw/lib";

const parsed = result(() => JSON.parse('{"id":42}'));
if (parsed.ok) console.log(parsed.value);

// request throws on failure. Wrap it when you want to handle the outcome as a value.
const response = await resultAsync(() =>
	request("https://example.org/items", { responseType: "json", retries: 2 }),
);
if (response.ok) {
	console.log(response.value.data);
} else if (response.error instanceof HttpError) {
	console.log(response.error.status);
} else {
	throw response.error;
}
```

To migrate from `await result(fn)`, use `await resultAsync(fn)`. To migrate from the deprecated
`promise(fn)`, use `resultAsync(fn)` and change `data` to `value`. Prefer `ok(value)` and
`err(error)` when constructing results.

## grouping, headers and pagination

```ts
import { groupBy, mergeHeaders, mergeUrlSearchParams, createPagination } from "@acdh-oeaw/lib";

const items = [{ name: "Pear", tags: ["green", "ripe"] }];
const groups = groupBy(items, (item) => item.tags);
groups["green"]?.[0]; // the pear belongs to both groups

mergeHeaders({ accept: "text/plain" }, { accept: "text/html" }).get("accept");
// "text/plain, text/html"
mergeUrlSearchParams("tag=green", { tag: ["ripe", null] }).getAll("tag");
// ["green", "ripe"]

createPagination({ page: 5, pages: 10, edges: 1, neighbors: 1 });
// page and ellipsis items for 1 … 4 5 6 … 10
```

`groupBy` and `keyBy` return partial records. Check for missing keys. For arbitrary keys, use
`groupByToMap` and `keyByToMap`. Both merge helpers append values and leave the inputs unchanged.

## utilities

- `addTrailingSlash`
- `assert`
- `capitalize`
- `clamp`
- `createFormData`
- `createHeaders`
- `createPagination`
- `createTimer`
- `createUrl`
- `createUrlSearchParams`
- `debounce`
- `ensureArray`
- `fromDottedEntries`
- `get`
- `getFormDataValues`
- `groupBy`, `groupByToMap`
- `identity`
- `includes`
- `isNonNullable`
- `isNonEmptyArray`
- `isNonEmptyString`
- `isPlainObject`
- `isThenable`
- `isUrl`
- `isoDate`
- `keyBy`, `keyByToMap`
- `log`
- `mergeHeaders`
- `mergeUrlSearchParams`
- `noop`
- `omit`
- `pick`
- `promise`
- `range`
- `removeTrailingSlash`
- `request`, `RequestError`, `AbortError`, `HttpError`, `NetworkError`, `ParseError`,
  `TimeoutError`, `ValidationError`, `isServiceUnavailableError`
- `Result`, `err`, `ok`, `isErr`, `isOk`, `result`, `resultAsync`
- `set`
- `singleton`
- `template`
- `times`
- `unique`
- `unreachable`
- `wait`
- `warn`

## benchmarks

See [object utility benchmarks](./benchmarks/readme.md) for local Node and Bun throughput checks and
Node heap allocation measurements.
