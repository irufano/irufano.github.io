export const CHARACTER_CATEGORIES = {
	invisible: 'Invisible',
	space: 'Special spaces',
	typography: 'Smart punctuation',
	lookalike: 'Lookalike letters'
} as const;

export type CharacterCategory = keyof typeof CHARACTER_CATEGORIES;

export type CharacterInfo = {
	char: string;
	code: string;
	name: string;
	category: CharacterCategory;
	replacement: string;
};

/** `info` is set when the segment is a single suspicious character. */
export type TextSegment = { text: string; info?: CharacterInfo };

const CHARACTERS = new Map<string, CharacterInfo>();

function add(category: CharacterCategory, char: string, name: string, replacement: string) {
	const code = `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
	CHARACTERS.set(char, { char, code, name, category, replacement });
}

function addRange(
	category: CharacterCategory,
	from: number,
	to: number,
	name: string,
	replacement: string | ((code: number) => string)
) {
	for (let code = from; code <= to; code++) {
		const value = typeof replacement === 'string' ? replacement : replacement(code);
		add(category, String.fromCodePoint(code), name, value);
	}
}

// Control characters, except tab (09), line feed (0A), and carriage return (0D).
addRange('invisible', 0x00, 0x08, 'Control character', '');
addRange('invisible', 0x0b, 0x0c, 'Control character', '');
addRange('invisible', 0x0e, 0x1f, 'Control character', '');
addRange('invisible', 0x7f, 0x9f, 'Control character', '');
add('invisible', '\u00AD', 'Soft hyphen', '');
add('invisible', '\u034F', 'Combining grapheme joiner', '');
add('invisible', '\u061C', 'Arabic letter mark', '');
addRange('invisible', 0x115f, 0x1160, 'Hangul filler', '');
add('invisible', '\u180E', 'Mongolian vowel separator', '');
add('invisible', '\u200B', 'Zero-width space', '');
add('invisible', '\u200C', 'Zero-width non-joiner', '');
add('invisible', '\u200D', 'Zero-width joiner', '');
add('invisible', '\u200E', 'Left-to-right mark', '');
add('invisible', '\u200F', 'Right-to-left mark', '');
addRange('invisible', 0x202a, 0x202e, 'Text direction control', '');
add('invisible', '\u2060', 'Word joiner', '');
addRange('invisible', 0x2061, 0x2064, 'Invisible math operator', '');
addRange('invisible', 0x2066, 0x2069, 'Text direction control', '');
add('invisible', '\u3164', 'Hangul filler', '');
addRange('invisible', 0xfe00, 0xfe0f, 'Variation selector', '');
add('invisible', '\uFEFF', 'Byte order mark (BOM)', '');
add('invisible', '\uFFA0', 'Hangul filler', '');
addRange('invisible', 0xe0000, 0xe007f, 'Tag character', '');
addRange('invisible', 0xe0100, 0xe01ef, 'Variation selector', '');

add('space', '\u0085', 'Next line', '\n');
add('space', '\u00A0', 'Non-breaking space', ' ');
add('space', '\u1680', 'Ogham space', ' ');
addRange('space', 0x2000, 0x200a, 'Fixed-width space', ' ');
add('space', '\u2028', 'Line separator', '\n');
add('space', '\u2029', 'Paragraph separator', '\n');
add('space', '\u202F', 'Narrow non-breaking space', ' ');
add('space', '\u205F', 'Mathematical space', ' ');
add('space', '\u3000', 'Ideographic space', ' ');

for (const char of '‘’‚‛') add('typography', char, 'Smart single quote', "'");
for (const char of '“”„‟') add('typography', char, 'Smart double quote', '"');
for (const char of '\u2010\u2011') add('typography', char, 'Unicode hyphen', '-');
add('typography', '\u2012', 'Figure dash', '-');
add('typography', '\u2013', 'En dash', '-');
add('typography', '\u2014', 'Em dash', '-');
add('typography', '\u2015', 'Horizontal bar', '-');
add('typography', '\u2212', 'Minus sign', '-');
add('typography', '\u2026', 'Ellipsis', '...');

const CYRILLIC = 'АВЕЅІЈКМНОРСТУХԚԜаеѕіјорсухԁһӏԛԝ';
const CYRILLIC_LATIN = 'ABESIJKMHOPCTYXQWaesijopcyxdhlqw';
const GREEK = 'ΑΒΕΖΗΙΚΜΝΟΡΤΥΧο';
const GREEK_LATIN = 'ABEZHIKMNOPTYXo';
[...CYRILLIC].forEach((char, i) => add('lookalike', char, 'Cyrillic letter', CYRILLIC_LATIN[i]));
[...GREEK].forEach((char, i) => add('lookalike', char, 'Greek letter', GREEK_LATIN[i]));
const fromFullwidth = (code: number) => String.fromCodePoint(code - 0xfee0);
addRange('lookalike', 0xff10, 0xff19, 'Fullwidth digit', fromFullwidth);
addRange('lookalike', 0xff21, 0xff3a, 'Fullwidth letter', fromFullwidth);
addRange('lookalike', 0xff41, 0xff5a, 'Fullwidth letter', fromFullwidth);

// Invisible characters that text needs: emoji sequences, keycaps, and the joiners
// that shape Arabic and Indic scripts. Removing them would change the visible text.
const PROTECTED = new RegExp(
	[
		String.raw`\p{Extended_Pictographic}[\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}]*(?:\u200D\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*)*(?:[\u{E0020}-\u{E007E}]+\u{E007F})?`,
		String.raw`[0-9#*]\uFE0F?\u20E3`,
		String.raw`[${[
			'Arabic',
			'Syriac',
			'Devanagari',
			'Bengali',
			'Gurmukhi',
			'Gujarati',
			'Oriya',
			'Tamil',
			'Telugu',
			'Kannada',
			'Malayalam',
			'Sinhala',
			'Khmer',
			'Mongolian'
		]
			.map((script) => `\\p{Script=${script}}`)
			.join('')}]\p{M}*[\u200C\u200D]`
	].join('|'),
	'gu'
);

/** True when the text has letters of the script that Latin has no twin for, so it is really used. */
const usesScript = (text: string, letters: RegExp) =>
	(text.match(letters) ?? []).some((char) => !CHARACTERS.has(char));

/** Splits text into plain parts and suspicious characters of the chosen categories. */
export function inspectText(
	text: string,
	categories: Record<CharacterCategory, boolean>
): TextSegment[] {
	const segments: TextSegment[] = [];
	let plain = '';
	const flush = () => {
		if (plain) segments.push({ text: plain });
		plain = '';
	};

	const realScripts = {
		'Cyrillic letter': usesScript(text, /\p{Script=Cyrillic}/gu),
		'Greek letter': usesScript(text, /\p{Script=Greek}/gu)
	} as Record<string, boolean>;

	const scan = (part: string) => {
		for (const [token] of part.matchAll(/[\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+/gu)) {
			const hasLatin = /\p{Script=Latin}/u.test(token);
			for (const char of token) {
				const info = CHARACTERS.get(char);
				// Ordinary Russian or Greek words are not lookalikes, unless mixed with Latin letters.
				const genuine = info && realScripts[info.name] && !hasLatin;
				if (!info || !categories[info.category] || genuine) {
					plain += char;
					continue;
				}
				flush();
				segments.push({ text: char, info });
			}
		}
	};

	let end = 0;
	for (const match of text.matchAll(PROTECTED)) {
		scan(text.slice(end, match.index));
		plain += match[0];
		end = match.index + match[0].length;
	}
	scan(text.slice(end));
	flush();
	return segments;
}

export const cleanText = (segments: TextSegment[]) =>
	segments.map(({ text, info }) => info?.replacement ?? text).join('');

/** Counts each suspicious character, most frequent first. */
export function countCharacters(segments: TextSegment[]) {
	const counts = new Map<CharacterInfo, number>();
	for (const { info } of segments) {
		if (info) counts.set(info, (counts.get(info) ?? 0) + 1);
	}
	return [...counts].map(([info, count]) => ({ info, count })).sort((a, b) => b.count - a.count);
}
