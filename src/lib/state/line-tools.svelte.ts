import type { LineOptions } from '#lib/utils/text-lines.ts';

export const DEFAULT_LINE_OPTIONS: LineOptions = {
	split: 'newline',
	customSplit: '',
	join: 'newline',
	customJoin: '',
	trim: true,
	removeEmpty: true,
	unique: false,
	ignoreCase: false,
	sort: 'none',
	reverse: false,
	prefix: '',
	suffix: ''
};

/** Turns a list of IDs into values for an SQL IN clause. */
export const LINE_TOOLS_EXAMPLE = {
	input: `USR-10
USR-2

USR-7
USR-2`,
	options: {
		...DEFAULT_LINE_OPTIONS,
		unique: true,
		sort: 'asc',
		prefix: "'",
		suffix: "'",
		join: 'comma-space'
	} satisfies LineOptions
};

export const lineToolsState = $state({
	input: '',
	options: { ...DEFAULT_LINE_OPTIONS }
});
