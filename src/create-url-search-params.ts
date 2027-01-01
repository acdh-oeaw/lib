import { applyParams, type Params } from "./params.ts";

export type CreateUrlSearchParamsParams = FormData | Params | URLSearchParams | string;

export function createUrlSearchParams(params: CreateUrlSearchParamsParams): URLSearchParams {
	if (typeof params === "string" || params instanceof URLSearchParams) {
		return new URLSearchParams(params);
	}

	if (params instanceof FormData) {
		// @ts-expect-error FormData may contain files, which URLSearchParams converts to "[object File]".
		return new URLSearchParams(params);
	}
	const search = new URLSearchParams();
	applyParams(search, params);
	return search;
}
