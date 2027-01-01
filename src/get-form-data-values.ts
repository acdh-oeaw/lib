import { fromDottedEntries } from "./from-dotted-entries.ts";

export function getFormDataValues(formData: FormData): Record<string, unknown> {
	return fromDottedEntries(fields(formData));
}

function* fields(formData: FormData) {
	for (const entry of formData) {
		const [name, value] = entry;
		/** Ignore React server action metadata and empty inputs. */
		if (!name.startsWith("$ACTION_") && value !== "") {
			yield entry;
		}
	}
}
