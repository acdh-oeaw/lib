/** Only inherited names need a definition to avoid invoking a prototype setter. */
export function writeOwn(obj: object, key: PropertyKey, value: unknown): void {
	if (key in obj && !Object.hasOwn(obj, key)) {
		Object.defineProperty(obj, key, {
			value,
			writable: true,
			enumerable: true,
			configurable: true,
		});
	} else {
		(obj as Record<PropertyKey, unknown>)[key] = value;
	}
}
