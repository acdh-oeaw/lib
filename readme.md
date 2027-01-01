# @acdh-oeaw/lib

JavaScript utilities with TypeScript declarations. Import individual functions from the package
root.

- [URLs and headers](#urls-and-headers)
- [HTTP requests](#http-requests)
- [Errors and results](#errors-and-results)
- [Dotted paths and form data](#dotted-paths-and-form-data)
- [Collections and pagination](#collections-and-pagination)
- [Strings and dates](#strings-and-dates)
- [Timers and callbacks](#timers-and-callbacks)
- [Type guards and diagnostics](#type-guards-and-diagnostics)

## Installation

Node.js users need version 26.12.0 or later.

```bash
npm install @acdh-oeaw/lib
```

## URLs and headers

`createUrl` resolves a pathname against a base URL. A leading slash starts at the site root. Pass
`searchParams` to replace the query or `hash` to set the fragment.

```ts
import {
	createUrl,
	createUrlSearchParams,
	mergeHeaders,
	mergeUrlSearchParams,
} from "@acdh-oeaw/lib";

const filters = createUrlSearchParams({ tag: ["green", "ripe"], page: 2, sort: null });
const url = createUrl({
	baseUrl: "https://example.org/api/",
	pathname: "items",
	searchParams: filters,
});
url.href; // "https://example.org/api/items?tag=green&tag=ripe&page=2"

mergeUrlSearchParams(filters, { tag: "local" }).getAll("tag");
// ["green", "ripe", "local"]
mergeHeaders({ accept: "text/plain" }, { accept: "text/html" }).get("accept");
// "text/plain, text/html"
```

`createHeaders` and `createUrlSearchParams` accept records or lists of key-value pairs. They skip
`null` and `undefined`, stringify numbers and booleans, and append each array element separately.
Both merge helpers append values and leave the inputs unchanged.

Use `isUrl` to check whether a string parses without a base URL. For pathnames, `addTrailingSlash`
ensures a final slash and `removeTrailingSlash` removes one while preserving the root `/`.

## HTTP requests

`request` defaults to GET and returns `{ data, headers }`. Choose a `responseType` for every
request. Use `"text"` for a string, `"bytes"` for a `Uint8Array`, or `"void"` to discard the body
(required for HEAD). With `"json"`, the result is `unknown` until you validate it. An empty JSON
body yields `undefined`.

Pass a Standard Schema to validate JSON and infer the output type. This example uses Valibot, which
you install separately.

```ts
import { request } from "@acdh-oeaw/lib";
import * as v from "valibot";

const { data, headers } = await request("https://example.org/items", {
	method: "post",
	json: { name: "Pear" },
	responseType: "json",
	schema: v.object({ id: v.number() }),
});

data.id; // number
headers.get("location");
```

- Use `json` to serialize a value and default the content type to `application/json`. Use `body` for
  other payloads such as `FormData`.
- `timeout` defaults to 10,000 ms across all attempts, including reading and validating the
  response. Set it to `false` to disable the overall deadline. Use `attemptTimeout` to limit each
  attempt and `signal` to cancel the request.
- `retries` defaults to zero. GET, HEAD and OPTIONS can retry after network failures, attempt
  timeouts and HTTP 408, 429, 500, 502, 503 or 504. Stream bodies cannot be retried.

`request` accepts the standard `RequestInit` options. Pass a custom `fetch` for options which only
some runtimes support, such as `proxy` or `tls` in Bun:

```ts
await request("https://example.org/items", {
	responseType: "json",
	fetch: (input, init) => fetch(input, { ...init, proxy: "http://localhost:8080" }),
});
```

Runtime failures throw a `RequestError` subclass. Inspect `HttpError.status`, `headers` and `body`
(the first 4 KiB) for unsuccessful responses. `ParseError` indicates a decoding failure and
`ValidationError.issues` describes schema mismatches. Cancellation raises `AbortError`.
`isServiceUnavailableError` matches `NetworkError`, `TimeoutError` and HTTP 502, 503 or 504. Invalid
arguments can throw other errors.

## Errors and results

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
`promise(fn)`, use `resultAsync(fn)` and change `data` to `value`. Construct a `Result<T, E>` with
`ok(value)` or `err(error)`. Use `isOk` and `isErr` to filter arrays of results.

## Dotted paths and form data

`get` and `set` follow own properties. A string path splits on dots. Pass an array of segments when
a key contains a literal dot. `set` mutates the object and accepts an updater function. `get`
returns `unknown` in TypeScript and yields `undefined` for missing properties.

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

## Collections and pagination

Use `groupBy` when a key can have several matches. The callback can return multiple keys to put one
item in several groups. Use `keyBy` for a single item per key. The last match wins.

```ts
import { createPagination, groupBy, keyBy, omit, pick } from "@acdh-oeaw/lib";

const items = [{ id: 1, name: "Pear", tags: ["green", "ripe"] }];
const groups = groupBy(items, (item) => item.tags);
groups["green"]?.[0]?.name; // "Pear"

const pear = keyBy(items, (item) => item.id)[1];
if (pear) {
	pick(pear, ["name"]); // { name: "Pear" }
	omit(pear, ["tags"]); // { id: 1, name: "Pear" }
}

createPagination({ page: 5, pages: 10, edges: 1, neighbors: 1 });
// Page and ellipsis items for 1 … 4 5 6 … 10
```

Both lookups return partial records. Check for missing keys or use `groupByToMap` and `keyByToMap`
for Map lookups with arbitrary keys. `pick` and `omit` return shallow copies.

`createPagination` uses one-based pages. Render each item by its `type`. A `"page"` item has a
`page` number and an `"ellipsis"` item has a `position` of `"start"` or `"end"`.

| Call                 | Result                                                          |
| -------------------- | --------------------------------------------------------------- |
| `ensureArray(value)` | The original array or a single-element array wrapping the value |
| `unique([2, 1, 2])`  | `[2, 1]` in first-seen order                                    |
| `range(2, 4)`        | `[2, 3, 4]` including both endpoints                            |
| `times(3)`           | `[null, null, null]`                                            |
| `clamp(0, 12, 10)`   | `10` with arguments in minimum, value, maximum order            |

## Strings and dates

```ts
import { capitalize, isoDate, template } from "@acdh-oeaw/lib";

capitalize("istanbul", "tr"); // "İstanbul"
isoDate(new Date("2025-01-01T01:00:00+02:00")); // "2024-12-31" in UTC
template("{item.name} × {count}", { item: { name: "Pear" }, count: 2 }); // "Pear × 2"
```

`capitalize` uppercases the first code point and preserves the rest. `template` resolves dotted
paths and leaves placeholders unchanged unless the value is a string or number.

## Timers and callbacks

- `wait(ms, signal?)` returns a promise that rejects with the signal's reason if aborted.
- `createTimer(callback, delay)` starts a one-shot timer. Call `pause()` and `resume()` on the
  returned object to preserve the remaining time.
- `debounce(callback, delay)` waits until calls stop for the specified delay, then invokes the
  callback with the last arguments and receiver. Both timer helpers take positive integer
  milliseconds.
- `singleton(factory)` returns a function that caches the first value the factory returns.
- `identity(value)` returns its argument. Use `noop` for a callback that does nothing.

## Type guards and diagnostics

- `isNonNullable` excludes `null` and `undefined`. Use `values.filter(isNonNullable)` to keep values
  such as `0` and `false`.
- `isNonEmptyArray` checks for an array with an element at index zero. `isNonEmptyString` accepts
  any string with positive length, including whitespace.
- `includes(values, value)` checks array membership and can narrow a wider type on a match.
- `isPlainObject` accepts objects whose prototype is `Object.prototype` or `null`. `isThenable`
  checks for a callable `then` method.
- `assert(value, message?)` throws for `false`, `null` or `undefined`. You can pass an error factory
  instead of a message. `unreachable()` always throws.
- `warn(condition, message)` logs a warning for `false`, `null` or `undefined`. `log` provides
  `log`, `info`, `success`, `warn` and `error` methods.
