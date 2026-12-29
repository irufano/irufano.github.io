import { wordlist } from '@scure/bip39/wordlists/english.js';
import { bytesToBase64, bytesToBase64Url, bytesToHex } from './bytes';
import { randomBytes, randomChars, randomInt } from './random';

export const CHARACTER_SETS = {
	lower: { label: 'a-z', chars: 'abcdefghijklmnopqrstuvwxyz' },
	upper: { label: 'A-Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
	digits: { label: '0-9', chars: '0123456789' },
	symbols: { label: 'Symbols', chars: '!@#$%^&*()-_=+[]{};:,.?/' }
} as const;

export type CharacterSet = keyof typeof CHARACTER_SETS;

const LOOKALIKES = /[Il1O0o]/g;

export type PasswordOptions = {
	length: number;
	sets: Record<CharacterSet, boolean>;
	avoidLookalikes: boolean;
};

function alphabets({ sets, avoidLookalikes }: PasswordOptions): string[] {
	return (Object.keys(CHARACTER_SETS) as CharacterSet[])
		.filter((key) => sets[key])
		.map((key) => {
			const { chars } = CHARACTER_SETS[key];
			return avoidLookalikes ? chars.replace(LOOKALIKES, '') : chars;
		});
}

/** Contains at least one character of every selected set. Empty when no set is selected. */
export function generatePassword(options: PasswordOptions): string {
	const groups = alphabets(options);
	if (!groups.length) return '';
	// A shorter password could never hold one character of every set.
	const length = Math.max(options.length, groups.length);
	let password: string;
	// Drawing again keeps every valid password equally likely; placing characters would not.
	do {
		password = randomChars(groups.join(''), length);
	} while (!groups.every((group) => [...password].some((char) => group.includes(char))));
	return password;
}

export function passwordBits(options: PasswordOptions): number {
	const size = alphabets(options).join('').length;
	return size ? options.length * Math.log2(size) : 0;
}

export type PassphraseOptions = { words: number; separator: string; capitalize: boolean };

export function generatePassphrase({ words, separator, capitalize }: PassphraseOptions): string {
	return Array.from({ length: words }, () => {
		const word = wordlist[randomInt(wordlist.length)];
		return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
	}).join(separator);
}

export function passphraseBits({ words }: PassphraseOptions): number {
	return words * Math.log2(wordlist.length);
}

export const SECRET_ENCODINGS = {
	hex: { label: 'Hex', encode: (bytes: Uint8Array) => bytesToHex(bytes) },
	base64: { label: 'Base64', encode: bytesToBase64 },
	base64url: { label: 'Base64url', encode: bytesToBase64Url }
} as const;

export type SecretOptions = { bytes: number; encoding: keyof typeof SECRET_ENCODINGS };

export function generateSecret({ bytes, encoding }: SecretOptions): string {
	return SECRET_ENCODINGS[encoding].encode(randomBytes(bytes));
}

export function describeStrength(bits: number): string {
	if (bits < 50) return 'Weak';
	if (bits < 75) return 'Fair';
	if (bits < 100) return 'Strong';
	return 'Very strong';
}
