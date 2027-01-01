import { applyParams, type Params } from "./params.ts";

export type CreateHeadersParams = Headers | Params;

export function createHeaders(params: CreateHeadersParams): Headers {
	if (params instanceof Headers) {
		return new Headers(params);
	}
	const headers = new Headers();
	applyParams(headers, params);
	return headers;
}
