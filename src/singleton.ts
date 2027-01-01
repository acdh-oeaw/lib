export function singleton<T>(factory: () => T): () => T {
	let initialized = false;
	let instance: T;
	return () => {
		if (!initialized) {
			instance = factory();
			initialized = true;
		}
		return instance;
	};
}
