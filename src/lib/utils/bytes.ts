/** Decodes Base64 or Base64url, with or without padding. Throws on anything else. */
export function base64ToBytes(text: string): Uint8Array<ArrayBuffer> {
	const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/').replace(/[\s=]/g, ''));
	return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

export function bytesToBase64Url(bytes: Uint8Array): string {
	return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export function bytesToHex(bytes: Uint8Array, separator = ''): string {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(separator);
}

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** Decodes RFC 4648 Base32, ignoring case, spaces, dashes and padding. */
export function base32ToBytes(text: string): Uint8Array<ArrayBuffer> {
	const bytes: number[] = [];
	let buffer = 0;
	let bits = 0;
	for (const char of text.toUpperCase().replace(/[\s=-]/g, '')) {
		const value = BASE32.indexOf(char);
		if (value < 0) throw new Error(`"${char}" is not a Base32 character (A-Z and 2-7).`);
		buffer = ((buffer << 5) | value) & 0xfff;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			bytes.push((buffer >> bits) & 0xff);
		}
	}
	return Uint8Array.from(bytes);
}

export function bytesToBase32(bytes: Uint8Array): string {
	let text = '';
	let buffer = 0;
	let bits = 0;
	for (const byte of bytes) {
		buffer = ((buffer << 8) | byte) & 0xfff;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			text += BASE32[(buffer >> bits) & 31];
		}
	}
	return bits ? text + BASE32[(buffer << (5 - bits)) & 31] : text;
}
