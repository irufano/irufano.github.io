/** Splits a line into words, also at camelCase and acronym boundaries (`parseXMLFile`). */
function toWords(line: string): string[] {
	return (
		line
			.normalize('NFC')
			.replace(/['’]/g, '')
			.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
			.replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
			.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
	);
}

const lower = (text: string) => text.toLowerCase();
const upper = (text: string) => text.toUpperCase();
const capitalize = (word: string) => word.replace(/^./u, upper);

const eachLine = (convert: (line: string) => string) => (text: string) =>
	text.split('\n').map(convert).join('\n');

const joinWords = (separator: string, convert: (word: string, index: number) => string) =>
	eachLine((line) => toWords(line).map(convert).join(separator));

/** Title and Sentence case keep punctuation, but read a lone identifier as words. */
const toProse = (line: string) =>
	lower(/^[\p{L}\p{M}\p{N}_-]+$/u.test(line.trim()) ? toWords(line).join(' ') : line);

export const TEXT_CASES: { label: string; convert: (text: string) => string }[] = [
	{
		label: 'camelCase',
		convert: joinWords('', (word, i) => (i ? capitalize(lower(word)) : lower(word)))
	},
	{ label: 'PascalCase', convert: joinWords('', (word) => capitalize(lower(word))) },
	{ label: 'snake_case', convert: joinWords('_', lower) },
	{ label: 'CONSTANT_CASE', convert: joinWords('_', upper) },
	{ label: 'kebab-case', convert: joinWords('-', lower) },
	{ label: 'dot.case', convert: joinWords('.', lower) },
	{
		label: 'Title Case',
		convert: eachLine((line) => toProse(line).replace(/[\p{L}\p{M}\p{N}'’]+/gu, capitalize))
	},
	{
		label: 'Sentence case',
		convert: eachLine((line) => toProse(line).replace(/(^|[.!?]\s+)([^\p{L}\p{N}]*\p{L})/gu, upper))
	},
	{ label: 'UPPER CASE', convert: upper },
	{ label: 'lower case', convert: lower }
];
