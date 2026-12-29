function gcd(a: number, b: number): number {
	return b ? gcd(b, a % b) : a;
}

/** The simplest whole-number ratio, e.g. 1920 x 1080 gives "16:9". Decimals are kept to 2 places. */
export function simplifyRatio(width: number, height: number): string {
	const w = Math.round(width * 100);
	const h = Math.round(height * 100);
	const divisor = gcd(w, h);
	return `${w / divisor}:${h / divisor}`;
}

/** Rounded to 2 decimal places. */
export function round2(n: number): number {
	return Math.round(n * 100) / 100;
}
