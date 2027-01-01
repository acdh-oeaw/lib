# @acdh-oeaw/lib

## 2.0.0

### Major Changes

- [#66](https://github.com/acdh-oeaw/lib/pull/66)
  [`3f99586`](https://github.com/acdh-oeaw/lib/commit/3f99586ae851a6b03aa693409e88df8aba740e5b)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - `request()` throws errors instead of
  returning a `Result`, and adds validation, retries, and safer timeouts.

  - Throws a subclass of `RequestError` for failures at runtime: `AbortError`, `TimeoutError`,
    `NetworkError`, `HttpError`, `ParseError` and `ValidationError`. Narrow with `instanceof`.
    Invalid arguments, like a malformed url, throw as they are. The `static is()` methods are
    removed
  - `HttpError` has `status`, `headers` and `body`, the first 4 KiB of the response body, instead of
    the `Response`. The rest of the body is discarded, so that the connection goes back to the pool
  - `schema` validates a json response body with any Standard Schema, like valibot or zod
  - `json` sends a json body. `body` only accepts `BodyInit`
  - `responseType` is `"bytes"`, `"json"`, `"text"` or `"void"`. An empty json body returns
    `undefined`. Use `"void"` for HEAD requests
  - `timeout` is for the whole request, including retries, reading and validating the body
  - `attemptTimeout` is for each attempt, and retries those which take longer
  - Retries only safe methods and respects `retry-after`. Retryable statuses are 408, 429, 500, 502,
    503 and 504. Support for retrying 413, 521, 522 and 524 has been removed
  - Error messages contain the method and url, without credentials
  - Uses `AbortSignal.any` to combine cancellation signals and detects network errors and timeouts
    in Bun
  - Adds `isServiceUnavailableError()`, for timeouts, network errors and gateway statuses

- [#70](https://github.com/acdh-oeaw/lib/pull/70)
  [`e9a0eff`](https://github.com/acdh-oeaw/lib/commit/e9a0eff6a66a382d4cda55f996106b5c6f91aaf1)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - - The minimum supported Node.js version
  is now 26.12.0. This includes fixes for memory leaks in `AbortSignal.any()`.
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

## 1.0.7

### Patch Changes

- [#64](https://github.com/acdh-oeaw/lib/pull/64)
  [`081153a`](https://github.com/acdh-oeaw/lib/commit/081153a44729a9526d3a68f608b7d0adca4fe8bc)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add warn util

## 1.0.6

### Patch Changes

- [#61](https://github.com/acdh-oeaw/lib/pull/61)
  [`9840615`](https://github.com/acdh-oeaw/lib/commit/9840615631e68e9d96637084afdc4515207d7821)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add singleton

## 1.0.5

### Patch Changes

- [#58](https://github.com/acdh-oeaw/lib/pull/58)
  [`5081359`](https://github.com/acdh-oeaw/lib/commit/5081359d7b93172babb4e6313308c67aae6a3376)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add createFormData util

## 1.0.4

### Patch Changes

- [#56](https://github.com/acdh-oeaw/lib/pull/56)
  [`83b2388`](https://github.com/acdh-oeaw/lib/commit/83b2388dddd360a38bab1ea7cbb9ef81cf97a99f)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - change error cause params order

## 1.0.3

### Patch Changes

- [#54](https://github.com/acdh-oeaw/lib/pull/54)
  [`261771f`](https://github.com/acdh-oeaw/lib/commit/261771f9b730101cc34ea1224f303f059623e1d2)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - fix: expose error types"

## 1.0.2

### Patch Changes

- [#51](https://github.com/acdh-oeaw/lib/pull/51)
  [`feccada`](https://github.com/acdh-oeaw/lib/commit/feccadadfc7e1ea973bc4d2ec7bee75cf5dc479b)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - accept string as request url

## 1.0.1

### Patch Changes

- [#49](https://github.com/acdh-oeaw/lib/pull/49)
  [`18a4ee3`](https://github.com/acdh-oeaw/lib/commit/18a4ee3805d4ea05e6b72b5148d7ddab1914c448)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - make error type const

## 1.0.0

### Major Changes

- [#40](https://github.com/acdh-oeaw/lib/pull/40)
  [`f441c7d`](https://github.com/acdh-oeaw/lib/commit/f441c7de6f06f3d791d2aafba1a7c62c53adb19d)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - return result type from request,
  improve errors

### Minor Changes

- [#41](https://github.com/acdh-oeaw/lib/pull/41)
  [`363c3be`](https://github.com/acdh-oeaw/lib/commit/363c3be15fcff9641d50db26361e554e739bd953)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add result utility:

## 0.3.7

### Patch Changes

- [#38](https://github.com/acdh-oeaw/lib/pull/38)
  [`210e8b3`](https://github.com/acdh-oeaw/lib/commit/210e8b31363da5752b4a6f1e2fce5c9edd130693)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - use .mjs for export map because of
  tsdown

## 0.3.6

### Patch Changes

- [#36](https://github.com/acdh-oeaw/lib/pull/36)
  [`15a57bf`](https://github.com/acdh-oeaw/lib/commit/15a57bf088ee85bbf2351f5d0858ab190dfa640f)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - use regular pojo instead of
  null-prototype objects

## 0.3.5

### Patch Changes

- [#27](https://github.com/acdh-oeaw/lib/pull/27)
  [`41fe538`](https://github.com/acdh-oeaw/lib/commit/41fe538db3e969166e7a09112eeca8fffe7b2694)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - ensure readable stream is closed on
  empty json and void return types

## 0.3.4

### Patch Changes

- [#24](https://github.com/acdh-oeaw/lib/pull/24)
  [`86a8467`](https://github.com/acdh-oeaw/lib/commit/86a8467d77bb334308e48a5c6f35614f669147f1)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - update log.info icon

## 0.3.3

### Patch Changes

- [`0e325c1`](https://github.com/acdh-oeaw/lib/commit/0e325c1f2e714789b1455949fb73f6bdafb03c8a)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - enable tsdown unbundle option

- [#23](https://github.com/acdh-oeaw/lib/pull/23)
  [`946dea7`](https://github.com/acdh-oeaw/lib/commit/946dea72ababb48797a863226b633bc76eeefe15)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add result type

- [`6b590a3`](https://github.com/acdh-oeaw/lib/commit/6b590a3ff9cfdee2c7c79d58f2f6f57bb33242ab)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - replace tsup with tsdown

## 0.3.2

### Patch Changes

- [`450f176`](https://github.com/acdh-oeaw/lib/commit/450f176e689fb8ddc13251b9783d54d47665bb79)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - improve type narrowing in promise
  utility

## 0.3.1

### Patch Changes

- [`ae12a76`](https://github.com/acdh-oeaw/lib/commit/ae12a7620f36952b8136210ac3d5da27fde6cecc)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add addTrailingSlash

## 0.3.0

### Minor Changes

- [`a7dd21a`](https://github.com/acdh-oeaw/lib/commit/a7dd21ab1f82a91d77b664aef60c5cf391f59a3f)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add ensure-array

- [`a7dd21a`](https://github.com/acdh-oeaw/lib/commit/a7dd21ab1f82a91d77b664aef60c5cf391f59a3f)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add remove-trailing-slash

## 0.2.2

### Patch Changes

- [`1685fe0`](https://github.com/acdh-oeaw/lib/commit/1685fe0ff075a65d41779bb09b2dde57d5cc1153)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - handle readonly array in
  group-by-to-map

## 0.2.1

### Patch Changes

- [`d4ce59e`](https://github.com/acdh-oeaw/lib/commit/d4ce59e787b67f5257da16133232b2557036b987)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - accept readonly arrays as input to
  key-by and group-by

## 0.2.0

### Minor Changes

- [`dbc9a4e`](https://github.com/acdh-oeaw/lib/commit/dbc9a4ebda0cdd24de5e2919b245eec42bea5999)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - improve request types

## 0.1.12

### Patch Changes

- [`2cf44eb`](https://github.com/acdh-oeaw/lib/commit/2cf44eb7beb2378b98cd353b045a34d75ff92f9d)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add iso-date format utility

## 0.1.11

### Patch Changes

- [`70aaf48`](https://github.com/acdh-oeaw/lib/commit/70aaf48616baecfa352af2f0ff7972bfe765603b)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add template utility

## 0.1.10

### Patch Changes

- [`d2abbcc`](https://github.com/acdh-oeaw/lib/commit/d2abbcc91f31c793fa77a3d1998aff89ed58d262)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - allow setter function on set

## 0.1.9

### Patch Changes

- [`e720f45`](https://github.com/acdh-oeaw/lib/commit/e720f45edce4e57640efb20436aeb20072a7ab0c)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - feat: add get-form-data-values, get,
  and identity utilities

## 0.1.8

### Patch Changes

- [`4bbf774`](https://github.com/acdh-oeaw/lib/commit/4bbf774d429cacd4586d828c091b2043cb114cf0)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add set utility

- [`6a0e15f`](https://github.com/acdh-oeaw/lib/commit/6a0e15f187d3ceecd1997739273f08e292ed22e0)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add includes utility

- [`a09e9f6`](https://github.com/acdh-oeaw/lib/commit/a09e9f606e570bf9d1d02bfff52a38cba34927fc)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add unreachable util

- [`0e28c3d`](https://github.com/acdh-oeaw/lib/commit/0e28c3d2f9df5bcab1f1bb028bb756e5e9a4da03)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - remove no-longer-necessary workaround
  for next.js ReadonlyURLSearchParams

- [`980abe1`](https://github.com/acdh-oeaw/lib/commit/980abe17f1d12e975e8afd5b03f25ae37cb87704)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - disable minification

## 0.1.7

### Patch Changes

- [`380d809`](https://github.com/acdh-oeaw/lib/commit/380d8095cfb658569c49d52e1fbeab6a94d3faaa)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - treat next.js ReadonlyURLSearchParams
  like URLSearchParams

## 0.1.6

### Patch Changes

- [`3a5783c`](https://github.com/acdh-oeaw/lib/commit/3a5783c1092ca0391bb025cade28f06a744bedee)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add utilities to merge headers and
  search params

- [`91f4d6f`](https://github.com/acdh-oeaw/lib/commit/91f4d6f2b6d4c89ccc0e73415d1191b3c4296e94)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - allow passing array and instance to
  create-url-search-params and create-headers

## 0.1.5

### Patch Changes

- [`1a5f781`](https://github.com/acdh-oeaw/lib/commit/1a5f7810b307138ff68ca81951c5aaf462f37821)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add debounce utility

## 0.1.4

### Patch Changes

- [`f351857`](https://github.com/acdh-oeaw/lib/commit/f351857d5526c14c8f71e739c271afc78e154fe8)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - make request config type public

## 0.1.3

### Patch Changes

- [`99555b4`](https://github.com/acdh-oeaw/lib/commit/99555b4d11770a17598b4d0ee3f876219c8735a3)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add create-headers utility

## 0.1.2

### Patch Changes

- [`945a6c3`](https://github.com/acdh-oeaw/lib/commit/945a6c3411c67bd6685a0e140b472f0c05d1f5c5)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add request utility

- [`945a6c3`](https://github.com/acdh-oeaw/lib/commit/945a6c3411c67bd6685a0e140b472f0c05d1f5c5)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - make wait abortable

- [`945a6c3`](https://github.com/acdh-oeaw/lib/commit/945a6c3411c67bd6685a0e140b472f0c05d1f5c5)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add is-non-nullable utility

- [`56801ec`](https://github.com/acdh-oeaw/lib/commit/56801ec3632f95514efa794d29cab9c956925aaa)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - add is-non-nullable type guard

## 0.1.1

### Patch Changes

- [`7de76f9`](https://github.com/acdh-oeaw/lib/commit/7de76f9de2dd7b5065c0c719ab81a58c90b197d1)
  Thanks [@stefanprobst](https://github.com/stefanprobst)! - allow ts module resolution node
