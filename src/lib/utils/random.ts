export function randomBytes(length: number): Uint8Array<ArrayBuffer> {
	return crypto.getRandomValues(new Uint8Array(length));
}

/** A uniform random integer from 0 to max - 1, from the browser's secure generator. */
export function randomInt(max: number): number {
	// Values past the last full multiple of max would favour the low numbers.
	const limit = 2 ** 32 - (2 ** 32 % max);
	let value: number;
	do {
		value = crypto.getRandomValues(new Uint32Array(1))[0];
	} while (value >= limit);
	return value % max;
}

export function randomChars(alphabet: string, length: number): string {
	return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join('');
}
