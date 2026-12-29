import { diffArrays } from 'diff';

export type DiffOptions = { ignoreCase: boolean; ignoreWhitespace: boolean };

export type DiffSegment = { text: string; changed: boolean };

export type DiffLine = { number: number; segments: DiffSegment[] };

/** A side is missing when the line exists only in the other text. */
export type DiffRow = { equal: boolean; left?: DiffLine; right?: DiffLine };

/** Time allowed for one comparison, so very different large texts can't freeze the page. */
const TIME_LIMIT_MS = 1000;

type Chunk = { equal: boolean; left: string[]; right: string[] };

/**
 * Aligns two token lists. The diff runs on normalized keys, but chunks hold the
 * original tokens, so ignored differences still show as typed on each side.
 */
function align(
	left: string[],
	right: string[],
	options: DiffOptions,
	deadline: number
): Chunk[] | null {
	const toKey = (token: string) => {
		const text = options.ignoreWhitespace ? token.replace(/\s+/g, '') : token;
		return options.ignoreCase ? text.toLowerCase() : text;
	};
	const changes = diffArrays(left.map(toKey), right.map(toKey), {
		timeout: deadline - Date.now()
	});
	if (!changes) return null;

	const chunks: Chunk[] = [];
	let l = 0;
	let r = 0;
	for (const { added, removed, count } of changes) {
		const equal = !added && !removed;
		let chunk = chunks.at(-1);
		if (!chunk || equal || chunk.equal) {
			chunk = { equal, left: [], right: [] };
			chunks.push(chunk);
		}
		if (!added) chunk.left = chunk.left.concat(left.slice(l, (l += count)));
		if (!removed) chunk.right = chunk.right.concat(right.slice(r, (r += count)));
	}
	return chunks;
}

const splitLines = (text: string) => (text ? text.split(/\r\n|\r|\n/) : []);
const splitWords = (line: string) => line.match(/[\p{L}\p{M}\p{N}_]+|\s+|[^\s]/gu) ?? [];
const plain = (text: string): DiffSegment[] => [{ text, changed: false }];

/** Highlights the words that differ between two versions of a line. */
function diffWords(left: string, right: string, options: DiffOptions, deadline: number) {
	const chunks = align(splitWords(left), splitWords(right), options, deadline);
	if (!chunks) return { left: plain(left), right: plain(right) };

	const toSegments = (side: 'left' | 'right') =>
		chunks
			.map((chunk) => {
				const text = chunk[side].join('');
				const ignored = options.ignoreWhitespace && !text.trim();
				return { text, changed: !chunk.equal && !ignored };
			})
			.filter((segment) => segment.text);
	return { left: toSegments('left'), right: toSegments('right') };
}

/** Compares two texts line by line. Returns null when the time limit is exceeded. */
export function diffText(left: string, right: string, options: DiffOptions): DiffRow[] | null {
	const deadline = Date.now() + TIME_LIMIT_MS;
	const chunks = align(splitLines(left), splitLines(right), options, deadline);
	if (!chunks) return null;

	const rows: DiffRow[] = [];
	let leftNumber = 0;
	let rightNumber = 0;
	for (const chunk of chunks) {
		const length = Math.max(chunk.left.length, chunk.right.length);
		for (let i = 0; i < length; i++) {
			const l = chunk.left[i] as string | undefined;
			const r = chunk.right[i] as string | undefined;
			const words =
				!chunk.equal && l !== undefined && r !== undefined
					? diffWords(l, r, options, deadline)
					: undefined;
			rows.push({
				equal: chunk.equal,
				left:
					l === undefined ? undefined : { number: ++leftNumber, segments: words?.left ?? plain(l) },
				right:
					r === undefined ? undefined : { number: ++rightNumber, segments: words?.right ?? plain(r) }
			});
		}
	}
	return rows;
}
