import type { CharacterCategory } from '#lib/utils/invisible-characters.ts';

// Escaped so the hidden characters stay visible in the source.
export const INVISIBLE_EXAMPLE =
	'user\u200Bname and username look the same.\n' +
	'This\u00A0line has a non-breaking space.\n' +
	'\u201CSmart quotes\u201D \u2013 and dashes\u2026\n' +
	'p\u0430ypal.com has a Cyrillic letter.';

export const invisibleCharactersState = $state({
	input: '',
	categories: {
		invisible: true,
		space: true,
		typography: true,
		lookalike: true
	} as Record<CharacterCategory, boolean>
});
