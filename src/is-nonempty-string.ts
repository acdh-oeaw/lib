declare const nonEmpty: unique symbol;

export interface NonEmptyStringBrand {
	readonly [nonEmpty]: true;
}

export type NonEmptyString = string & NonEmptyStringBrand;

export function isNonEmptyString(str: unknown): str is NonEmptyString {
	return typeof str === "string" && str.length > 0;
}
