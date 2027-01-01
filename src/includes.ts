declare const included: unique symbol;
export type Included<T> = T & { readonly [included]: true };

/** Narrow a match without excluding the entire element type when a lookup fails. */
export function includes<T extends NonNullable<U>, U>(
	values: ReadonlyArray<T>,
	value: U,
): value is Included<T>;
export function includes<T extends U, U>(values: ReadonlyArray<T>, value: U): boolean;
export function includes(values: ReadonlyArray<unknown>, value: unknown): boolean {
	return values.includes(value);
}
