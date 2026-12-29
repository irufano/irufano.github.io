export const DELIMITERS = {
	newline: { label: 'New line', value: '\n' },
	comma: { label: 'Comma', value: ',' },
	'comma-space': { label: 'Comma + space', value: ', ' },
	semicolon: { label: 'Semicolon', value: ';' },
	tab: { label: 'Tab', value: '\t' },
	space: { label: 'Space', value: ' ' }
} as const;

export type Delimiter = keyof typeof DELIMITERS | 'custom';

export type LineSort = 'none' | 'asc' | 'desc' | 'length';

export type LineOptions = {
	split: Delimiter;
	customSplit: string;
	join: Delimiter;
	customJoin: string;
	trim: boolean;
	removeEmpty: boolean;
	unique: boolean;
	ignoreCase: boolean;
	sort: LineSort;
	reverse: boolean;
	prefix: string;
	suffix: string;
};

/** Custom delimiters may spell a line break or tab as `\n` or `\t`. */
const resolve = (delimiter: Delimiter, custom: string) =>
	delimiter === 'custom'
		? custom.replace(/\\n/g, '\n').replace(/\\t/g, '\t')
		: DELIMITERS[delimiter].value;

function removeDuplicates(items: string[], ignoreCase: boolean): string[] {
	const seen = new Set<string>();
	return items.filter((item) => {
		const key = ignoreCase ? item.toLowerCase() : item;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

function sortItems(items: string[], sort: LineSort, ignoreCase: boolean): string[] {
	if (sort === 'none') return items;
	if (sort === 'length') return items.toSorted((a, b) => a.length - b.length);
	// numeric: "item 2" comes before "item 10"
	const { compare } = new Intl.Collator(undefined, {
		numeric: true,
		sensitivity: ignoreCase ? 'accent' : 'variant'
	});
	return items.toSorted(sort === 'asc' ? compare : (a, b) => compare(b, a));
}

export function processLines(input: string, options: LineOptions) {
	if (!input) return { inputCount: 0, outputCount: 0, output: '' };

	const text = input.replace(/\r\n?/g, '\n');
	const separator = resolve(options.split, options.customSplit);
	const source = separator ? text.split(separator) : [text];

	let items = source;
	if (options.trim) items = items.map((item) => item.trim());
	if (options.removeEmpty) items = items.filter((item) => item.trim());
	if (options.unique) items = removeDuplicates(items, options.ignoreCase);
	items = sortItems(items, options.sort, options.ignoreCase);
	if (options.reverse) items = items.toReversed();

	return {
		inputCount: source.length,
		outputCount: items.length,
		output: items
			.map((item) => options.prefix + item + options.suffix)
			.join(resolve(options.join, options.customJoin))
	};
}
