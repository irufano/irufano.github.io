import { parseAllDocuments, stringify } from 'yaml';

export type ConvertResult =
	| { ok: true; value: string; notes: string[] }
	| { ok: false; error: string };

// `context.source` and `JSON.rawJSON` are not in TypeScript's lib yet.
type SourceReviver = (key: string, value: unknown, context?: { source?: string }) => unknown;
const { rawJSON } = JSON as unknown as { rawJSON: (text: string) => unknown };

/** Reads integers beyond 2^53 as BigInt, so long IDs keep every digit. */
const keepBigIntegers: SourceReviver = (_key, value, context) =>
	typeof value === 'number' &&
	!Number.isSafeInteger(value) &&
	context?.source &&
	/^-?\d+$/.test(context.source)
		? BigInt(context.source)
		: value;

const writeBigIntegers = (_key: string, value: unknown) =>
	typeof value === 'bigint' ? rawJSON(String(value)) : value;

export function jsonToYaml(json: string, indent: number): ConvertResult {
	try {
		const value = JSON.parse(json, keepBigIntegers);
		return {
			ok: true,
			// `compat` quotes strings such as yes, no and on, which YAML 1.1 parsers read as booleans.
			value: stringify(value, { indent, lineWidth: 0, compat: 'yaml-1.1' }),
			notes: []
		};
	} catch (e) {
		return { ok: false, error: (e as Error).message };
	}
}

export function yamlToJson(yaml: string, indent: number): ConvertResult {
	try {
		const docs = [...parseAllDocuments(yaml, { intAsBigInt: true, merge: true })];
		const error = docs.flatMap((doc) => doc.errors)[0];
		if (error) return { ok: false, error: error.message.trimEnd() };

		const notes = docs.flatMap((doc) => doc.warnings).map((warning) => warning.message.trimEnd());
		const values = docs.map((doc) => doc.toJS());
		// A leading or trailing `---` leaves an empty document that is not part of the data.
		const filled = values.filter((value) => value !== null);
		if (filled.length > 1) notes.unshift(`${filled.length} documents were combined into one array.`);

		return {
			ok: true,
			value: JSON.stringify(filled.length > 1 ? filled : (filled[0] ?? null), writeBigIntegers, indent),
			notes
		};
	} catch (e) {
		return { ok: false, error: (e as Error).message };
	}
}
