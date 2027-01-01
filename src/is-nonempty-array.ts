export type NonEmptyArray<T> = readonly [T, ...ReadonlyArray<T>];

export function isNonEmptyArray<T>(arr: ReadonlyArray<T>): arr is NonEmptyArray<T>;
export function isNonEmptyArray(arr: unknown): arr is NonEmptyArray<unknown>;
export function isNonEmptyArray(arr: unknown): boolean {
	return Array.isArray(arr) && Object.hasOwn(arr, 0);
}
