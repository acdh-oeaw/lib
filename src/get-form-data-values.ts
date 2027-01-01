import { createDottedRecord } from "./from-dotted-entries.ts";

export function getFormDataValues(formData: FormData): Record<string, unknown> {
	const { data, append } = createDottedRecord();
	formData.forEach((value, name) => {
		/** Ignore React server action metadata and empty inputs. */
		if (!name.startsWith("$ACTION_") && value !== "") {
			append(name, value);
		}
	});
	return data;
}
