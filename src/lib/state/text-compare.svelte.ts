export type DiffView = 'split' | 'unified';

export const TEXT_COMPARE_EXAMPLE = {
	left: `The quick brown fox jumps over the lazy dog.
Pack my box with five dozen jugs.
This line was removed.
How vexingly quick daft zebras jump!`,
	right: `The quick red fox leaps over the lazy dog.
Pack my box with five dozen jugs.
How vexingly quick daft zebras jump!
This line was added.`
};

export const textCompareState = $state({
	left: '',
	right: '',
	view: 'split' as DiffView,
	ignoreCase: false,
	ignoreWhitespace: false
});
