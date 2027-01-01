import type { StandardSchemaV1 } from "@standard-schema/spec";

import { wait } from "./wait.ts";

export type HttpMethod = "delete" | "get" | "head" | "options" | "patch" | "post" | "put";

interface ResponseTypes {
	bytes: Uint8Array<ArrayBuffer>;
	json: unknown;
	text: string;
	void: undefined;
}

export type ResponseType = keyof ResponseTypes;

/** @see {@link https://github.com/oven-sh/bun/issues/23741#issuecomment-3410060027} */
type Fetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

type RequestBody =
	| { body?: BodyInit; json?: never }
	| {
			body?: never;
			/** Serialized with `JSON.stringify`, and sent with a json `content-type`. */
			json: unknown;
	  };

interface BaseRequestOptions extends Omit<RequestInit, "body" | "method" | "signal"> {
	/**
	 * Milliseconds for each attempt, including reading and validating the body. Without it, an unresponsive server
	 * can use up the whole `timeout`, leaving no time for retries.
	 */
	attemptTimeout?: number;
	/** Custom `fetch`, like a mock, or a wrapper which adds options specific to a runtime. */
	fetch?: Fetch;
	/**
	 * Retries safe methods after network errors, attempt timeouts and http 408, 429, 500, 502, 503 and 504.
	 * Waits with exponential backoff, or as long as a `retry-after` header asks, if that fits within the
	 * `timeout` and is at most a minute.
	 *
	 * @default 0
	 */
	retries?: number;
	signal?: AbortSignal;
	/**
	 * Milliseconds for the whole request, including retries, reading and validating the body.
	 *
	 * @default 10_000
	 */
	timeout?: number | false;
}

export type RequestOptions<
	TResponseType extends ResponseType = ResponseType,
	TSchema extends StandardSchemaV1 | undefined = undefined,
> = BaseRequestOptions &
	RequestBody &
	({ method?: Exclude<HttpMethod, "head"> } | { method: "head"; responseType: "void" }) & {
		responseType: TResponseType;
		/** Validates a json response body, with any [Standard Schema](https://standardschema.dev), like valibot or zod. */
		schema?: TResponseType extends "json" ? TSchema : never;
	};

export interface RequestResponse<TData> {
	data: TData;
	headers: Headers;
}

type ResponseData<TResponseType extends ResponseType, TSchema> = TResponseType extends "json"
	? TSchema extends StandardSchemaV1
		? StandardSchemaV1.InferOutput<TSchema>
		: unknown
	: ResponseTypes[TResponseType];

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

const retryableStatusCodes = new Set([408, 429, 500, 502, 503, 504]);

const errorBodyBytes = 4096;

const maxRetryDelay = 60_000;

/**
 * Throws a `RequestError` subclass for errors at runtime, like an unreachable server or an error status. Invalid
 * arguments, like a malformed url, throw as they are, because they are bugs.
 */
export async function request<
	TResponseType extends ResponseType,
	TSchema extends StandardSchemaV1 | undefined = undefined,
>(
	url: URL | string,
	options: RequestOptions<TResponseType, TSchema>,
): Promise<RequestResponse<ResponseData<TResponseType, TSchema>>> {
	const prepared = prepareRequest(url, options);
	const { callerSignal, method, timeout, href } = prepared;
	const deadline = timeout === false ? Infinity : performance.now() + timeout;
	const overall = createRequestSignal(callerSignal, timeout);

	try {
		for (let attempt = 0; ; attempt++) {
			const result = await executeAttempt(prepared, overall.signal);
			if (!(result instanceof RequestError)) {
				return result as RequestResponse<ResponseData<TResponseType, TSchema>>;
			}

			const delay = getRetryDelay(result, attempt, prepared.retries, deadline - performance.now());
			if (delay == null) {
				throw result;
			}

			await wait(delay, overall.signal);
		}
	} catch (cause) {
		if (callerSignal?.aborted === true) {
			throw new AbortError({ cause: callerSignal.reason, method, url: href });
		}
		if (overall.signal.aborted) {
			throw new TimeoutError({ cause, method, url: href });
		}
		throw cause;
	} finally {
		overall.dispose();
	}
}

type PreparedRequest = ReturnType<typeof prepareRequest>;

function prepareRequest(
	url: URL | string,
	options: RequestOptions<ResponseType, StandardSchemaV1 | undefined>,
) {
	const {
		attemptTimeout,
		body: _body,
		fetch = globalThis.fetch,
		headers: _headers,
		json,
		method: _method = "get",
		responseType,
		retries = 0,
		schema,
		signal: callerSignal,
		timeout = 10_000,
		...init
	} = options;

	const method = _method.toUpperCase();
	const href = String(url);
	const headers = new Headers(_headers);

	let body: BodyInit | null = _body ?? null;

	if (json !== undefined) {
		body = JSON.stringify(json);
		if (!headers.has("content-type")) {
			headers.set("content-type", "application/json");
		}
	}

	if (responseType === "json" && !headers.has("accept")) {
		headers.set("accept", "application/json");
	}

	/** A stream can only be sent once. */
	const canRetry = safeMethods.has(method) && !(body instanceof ReadableStream);

	return {
		attemptTimeout,
		callerSignal,
		fetch,
		href,
		init: { ...init, body, headers, method },
		method,
		responseType: method === "HEAD" ? ("void" as const) : responseType,
		retries: canRetry && retries > 0 ? retries : 0,
		schema,
		timeout,
	};
}

/** Unlike AbortSignal.timeout(), this timer can be cleared as soon as the request or attempt ends. */
function createRequestSignal(parent: AbortSignal | undefined, timeout: number | false | undefined) {
	const controller = new AbortController();
	const signal = parent == null ? controller.signal : AbortSignal.any([parent, controller.signal]);
	const timer =
		typeof timeout === "number"
			? setTimeout(() => {
					controller.abort(new DOMException("The operation timed out.", "TimeoutError"));
				}, timeout)
			: undefined;

	return {
		signal,
		dispose() {
			clearTimeout(timer);
		},
	};
}

type AttemptFailure = HttpError | NetworkError | TimeoutError;

/** Return failures subject to retry policy. Throw terminal errors immediately. */
async function executeAttempt(
	prepared: PreparedRequest,
	overall: AbortSignal,
): Promise<RequestResponse<unknown> | AttemptFailure> {
	const { attemptTimeout, fetch, href, init, method, responseType, schema } = prepared;
	const attempt = createRequestSignal(overall, attemptTimeout);
	const { signal } = attempt;
	let phase: "fetch" | "decode" | "validate" = "fetch";

	try {
		signal.throwIfAborted();
		const response = await fetch(href, { ...init, signal });

		if (!response.ok) {
			const body = await readStart(response, errorBodyBytes);
			/** An attempt timeout only truncates the diagnostic body. Keep the status and retry-after. */
			overall.throwIfAborted();
			return new HttpError({ body, method, response, url: href });
		}

		phase = "decode";
		let data = await readBody(response, responseType);
		signal.throwIfAborted();

		if (responseType === "json" && schema != null) {
			phase = "validate";
			const result = await validate(schema, data, signal);
			if (result.issues != null) {
				throw new ValidationError({ issues: result.issues, method, url: href });
			}
			data = result.value;
		}

		return { data, headers: response.headers };
	} catch (cause) {
		if (overall.aborted) {
			throw cause;
		}

		const options = { cause, method, url: href };
		if (signal.aborted) {
			return new TimeoutError(options);
		}
		if (phase === "validate") {
			throw cause;
		}
		if (isBunSocketTimeout(cause)) {
			throw new TimeoutError(options);
		}
		if (isNetworkError(cause)) {
			return new NetworkError(options);
		}
		if (phase === "decode") {
			throw new ParseError(options);
		}
		throw cause;
	} finally {
		attempt.dispose();
	}
}

async function readBody(response: Response, responseType: ResponseType): Promise<unknown> {
	switch (responseType) {
		case "void":
			return discardBody(response);
		case "bytes":
			return new Uint8Array(await response.arrayBuffer());
		case "text":
			return response.text();
		case "json": {
			/** An empty body, like for http 204, has no json value. */
			const text = await response.text();
			return text === "" ? undefined : JSON.parse(text);
		}
	}
}

/** Standard Schema has no cancellation API. Stop waiting if the attempt ends. */
function validate(schema: StandardSchemaV1, data: unknown, signal: AbortSignal) {
	signal.throwIfAborted();
	const validation = schema["~standard"].validate(data);
	if ("then" in validation) {
		return raceWithSignal(validation, signal);
	}

	signal.throwIfAborted();
	return validation;
}

async function raceWithSignal<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
	const controller = new AbortController();
	try {
		const aborted = new Promise<never>((_, reject) => {
			signal.throwIfAborted();
			signal.addEventListener(
				"abort",
				() => {
					reject(signal.reason as Error);
				},
				{ signal: controller.signal },
			);
		});
		return await Promise.race([aborted, promise]);
	} finally {
		controller.abort();
	}
}

function getRetryDelay(
	error: AttemptFailure,
	attempt: number,
	retries: number,
	remaining: number,
): number | null {
	if (attempt >= retries) {
		return null;
	}

	if (error instanceof HttpError) {
		if (!retryableStatusCodes.has(error.status)) {
			return null;
		}

		const retryAfter = parseRetryAfter(error.headers.get("retry-after"));

		if (retryAfter != null) {
			return retryAfter <= maxRetryDelay && retryAfter < remaining ? retryAfter : null;
		}
	}

	/** Up to 30% shorter, so that clients which failed together don't retry together. */
	const delay = Math.min(300 * 2 ** attempt, maxRetryDelay) * (1 - Math.random() * 0.3);
	return delay < remaining ? delay : null;
}

/** Either seconds or an http date. */
function parseRetryAfter(value: string | null): number | null {
	if (value == null) {
		return null;
	}

	if (/^\d+$/.test(value)) {
		return Number(value) * 1000;
	}

	const date = Date.parse(value);

	return Number.isNaN(date) ? null : Math.max(date - Date.now(), 0);
}

/** Releases an unread body, so that its connection goes back to the pool. */
async function discardBody(response: Response): Promise<void> {
	try {
		await response.body?.cancel();
	} catch {
		/** Already released. */
	}
}

/** Reads up to `bytes` of the body as text, and discards the rest. */
async function readStart(response: Response, bytes: number): Promise<string> {
	if (response.body == null) {
		return "";
	}

	const reader = response.body.getReader();
	const chunks: Array<Uint8Array> = [];
	let length = 0;

	try {
		while (length < bytes) {
			const { done, value } = await reader.read();
			if (done) {
				break;
			}
			chunks.push(value);
			length += value.byteLength;
		}
	} catch {
		/** The start of the body is only informational. */
	} finally {
		await reader.cancel().catch(() => undefined);
	}

	const data = new Uint8Array(Math.min(length, bytes));
	let offset = 0;

	for (const chunk of chunks) {
		const part = chunk.subarray(0, data.length - offset);
		data.set(part, offset);
		offset += part.length;
	}

	return new TextDecoder().decode(data);
}

/** Works across realms, unlike `instanceof`, and in browsers without `Error.isError`. */
function isTypeError(error: unknown): error is TypeError {
	return (
		Object.prototype.toString.call(error) === "[object Error]" &&
		(error as Error).name === "TypeError"
	);
}

/** Bun rejects with a `TypeError` with code `Timeout` when its socket idle timeout fires. */
function isBunSocketTimeout(error: unknown): boolean {
	return isTypeError(error) && "code" in error && error.code === "Timeout";
}

/** Bun sets these codes on the `TypeError`, Node.js on its `cause`, which is matched by message. */
const networkErrorCodes = new Set([
	"EAI_AGAIN",
	"ECONNABORTED",
	"ECONNREFUSED",
	"ECONNRESET",
	"EHOSTUNREACH",
	"ENETUNREACH",
	"ENOTFOUND",
	"EPIPE",
	"ETIMEDOUT",
]);

const networkErrorMessages = new Set([
	"Failed to fetch",
	"fetch failed",
	"Network connection lost",
	"network error",
	"Network request failed",
	"NetworkError when attempting to fetch resource.",
	"terminated",
	"The Internet connection appears to be offline.",
]);

/**
 * Fetch rejects with a `TypeError` for network errors, but also for invalid requests, so match known codes and
 * messages. Messages adapted from `is-network-error` (MIT).
 *
 * @see {@link https://github.com/sindresorhus/is-network-error}
 */
function isNetworkError(error: unknown): boolean {
	if (!isTypeError(error)) {
		return false;
	}

	if ("code" in error && typeof error.code === "string" && networkErrorCodes.has(error.code)) {
		return true;
	}

	/** Safari also uses this message for other errors, which have a stack. */
	if (error.message === "Load failed") {
		return error.stack === undefined;
	}

	return (
		networkErrorMessages.has(error.message) ||
		error.message.startsWith("error sending request for url")
	);
}

interface RequestErrorOptions {
	cause?: unknown;
	method: string;
	url: string;
}

/** Removes credentials in the url, like `https://user:password@example.com`, which would end up in logs. */
function redactUrl(url: string): string {
	let parsed: URL;

	try {
		parsed = new URL(url, "https://example.invalid");
	} catch {
		return "[invalid URL]";
	}

	if (parsed.username === "" && parsed.password === "") {
		return url;
	}

	parsed.username = "";
	parsed.password = "";

	return url.trimStart().startsWith("//") ? parsed.href.slice(parsed.protocol.length) : parsed.href;
}

export abstract class RequestError extends Error {
	abstract override readonly name: string;
	readonly method: string;
	/** Without credentials. */
	readonly url: string;

	constructor(message: string, options: RequestErrorOptions) {
		const url = redactUrl(options.url);
		super(`${message} - ${options.method} ${url}`, { cause: options.cause });
		this.method = options.method;
		this.url = url;
	}
}

/** The caller's `signal` aborted. */
export class AbortError extends RequestError {
	override readonly name = "AbortError";

	constructor(options: RequestErrorOptions) {
		super("Request aborted", options);
	}
}

/** The request did not finish within its `timeout`, including retries, or its last attempt within the `attemptTimeout`. */
export class TimeoutError extends RequestError {
	override readonly name = "TimeoutError";

	constructor(options: RequestErrorOptions) {
		super("Request timed out", options);
	}
}

/** The server could not be reached, or the connection dropped. */
export class NetworkError extends RequestError {
	override readonly name = "NetworkError";

	constructor(options: RequestErrorOptions) {
		super("Network error", options);
	}
}

/** The response has an error status. `body` holds the start of the response body, the rest is discarded. */
export class HttpError extends RequestError {
	override readonly name = "HttpError";
	readonly status: number;
	readonly headers: Headers;
	readonly body: string;

	constructor(options: RequestErrorOptions & { body: string; response: Response }) {
		const { body, response } = options;
		super(`${String(response.status)} ${response.statusText}`, options);
		this.status = response.status;
		this.headers = response.headers;
		this.body = body;
	}
}

/** The response body is not valid, like malformed json. */
export class ParseError extends RequestError {
	override readonly name = "ParseError";

	constructor(options: RequestErrorOptions) {
		super("Invalid response body", options);
	}
}

/** The response body does not match the `schema`. */
export class ValidationError extends RequestError {
	override readonly name = "ValidationError";
	readonly issues: ReadonlyArray<StandardSchemaV1.Issue>;

	constructor(options: RequestErrorOptions & { issues: ReadonlyArray<StandardSchemaV1.Issue> }) {
		super("Unexpected response body", options);
		this.issues = options.issues;
	}
}

/** Gateway statuses, which mean that a service behind the server is not available. */
const serviceUnavailableStatuses = new Set([502, 503, 504]);

/** The service could not be reached or did not respond in time, so retrying later may succeed. */
export function isServiceUnavailableError(error: unknown): boolean {
	return (
		error instanceof TimeoutError ||
		error instanceof NetworkError ||
		(error instanceof HttpError && serviceUnavailableStatuses.has(error.status))
	);
}
