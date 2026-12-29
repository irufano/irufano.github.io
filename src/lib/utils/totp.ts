import { base32ToBytes } from './bytes';

export const TOTP_ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-512'] as const;
export type TotpAlgorithm = (typeof TOTP_ALGORITHMS)[number];

export type TotpOptions = { algorithm: TotpAlgorithm; digits: number; period: number };

export const DEFAULT_TOTP_OPTIONS: TotpOptions = { algorithm: 'SHA-1', digits: 6, period: 30 };

export function importTotpSecret(secret: string, algorithm: TotpAlgorithm): Promise<CryptoKey> {
	const bytes = base32ToBytes(secret);
	if (!bytes.length) throw new Error('The secret is too short.');
	return crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: algorithm }, false, ['sign']);
}

/** RFC 6238: the code for one time step (Unix seconds divided by the period). */
export async function totpCode(key: CryptoKey, step: number, digits: number): Promise<string> {
	const counter = new DataView(new ArrayBuffer(8));
	counter.setBigUint64(0, BigInt(step));
	const mac = new DataView(await crypto.subtle.sign('HMAC', key, counter));
	const offset = mac.getUint8(mac.byteLength - 1) & 0x0f;
	const number = mac.getUint32(offset) & 0x7fffffff;
	return String(number % 10 ** digits).padStart(digits, '0');
}

export type TotpUri = { secret: string; account: string; options: TotpOptions };

/** Reads the otpauth:// link that a 2FA QR code contains. */
export function parseTotpUri(uri: string): TotpUri {
	const url = URL.parse(uri.trim());
	if (url?.protocol !== 'otpauth:') throw new Error('This is not an otpauth:// link.');
	if (!/^otpauth:\/\/totp\//i.test(url.href)) {
		throw new Error('Only time-based (totp) links are supported.');
	}
	const params = url.searchParams;
	const secret = params.get('secret');
	if (!secret) throw new Error('The link has no secret.');

	const name = (params.get('algorithm') ?? 'SHA1').toUpperCase().replace(/^SHA-?/, 'SHA-');
	const algorithm = TOTP_ALGORITHMS.find((known) => known === name);
	const digits = Number(params.get('digits') ?? 6);
	const period = Number(params.get('period') ?? 30);
	if (!algorithm) throw new Error(`The algorithm ${name} is not supported.`);
	if (![6, 7, 8].includes(digits)) throw new Error('Codes must have 6, 7, or 8 digits.');
	if (!Number.isInteger(period) || period < 1) throw new Error('The period is not valid.');

	const label = url.pathname.split('/').pop() ?? '';
	let account = label;
	try {
		account = decodeURIComponent(label);
	} catch {
		// a label with broken escapes is shown as it is
	}
	return { secret, account, options: { algorithm, digits, period } };
}
