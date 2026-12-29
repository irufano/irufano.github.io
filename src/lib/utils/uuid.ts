import { bytesToHex } from './bytes';
import { randomBytes, randomChars } from './random';

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const NANOID = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

function formatUuid(bytes: Uint8Array, version: number): string {
	bytes[6] = (bytes[6] & 0x0f) | (version << 4);
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	return bytesToHex(bytes).replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}

function uuidV7(): string {
	const bytes = randomBytes(16);
	const time = new DataView(new ArrayBuffer(8));
	time.setBigUint64(0, BigInt(Date.now()));
	bytes.set(new Uint8Array(time.buffer, 2), 0);
	return formatUuid(bytes, 7);
}

function ulid(): string {
	let time = Date.now();
	let prefix = '';
	for (let i = 0; i < 10; i++) {
		prefix = CROCKFORD[time % 32] + prefix;
		time = Math.floor(time / 32);
	}
	return prefix + randomChars(CROCKFORD, 16);
}

export const ID_KINDS = {
	v4: { label: 'UUID v4', note: 'Fully random.', sorted: false, create: () => formatUuid(randomBytes(16), 4) },
	v7: { label: 'UUID v7', note: 'Starts with the time, so ids sort by creation.', sorted: true, create: uuidV7 },
	ulid: { label: 'ULID', note: 'Starts with the time, in 26 characters.', sorted: true, create: ulid },
	nanoid: { label: 'Nano ID', note: 'Short, random, and URL-safe.', sorted: false, create: () => randomChars(NANOID, 21) }
} as const;

export type IdKind = keyof typeof ID_KINDS;

export function generateIds(kind: IdKind, count: number): string[] {
	const { create, sorted } = ID_KINDS[kind];
	const ids = Array.from({ length: count }, create);
	// Ids from the same millisecond differ only in their random part.
	return sorted ? ids.sort() : ids;
}

export type IdDetails = { ok: true; kind: string; ms?: number } | { ok: false; error: string };

const UUID_VERSIONS: Record<string, string> = {
	'1': 'time and node',
	'2': 'DCE security',
	'3': 'name, MD5',
	'4': 'random',
	'5': 'name, SHA-1',
	'6': 'time and node, sortable',
	'7': 'Unix time and random',
	'8': 'custom'
};

/** Milliseconds between 1582-10-15, where v1 and v6 count from, and 1970-01-01. */
const GREGORIAN_OFFSET = 12_219_292_800_000n;

function gregorianToMs(hex: string): number {
	return Number(BigInt(`0x${hex}`) / 10_000n - GREGORIAN_OFFSET);
}

export function inspectId(input: string): IdDetails {
	const text = input.trim().replace(/^urn:uuid:/i, '').replace(/^\{(.*)\}$/, '$1');

	if (/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i.test(text)) {
		const ms = [...text.slice(0, 10).toUpperCase()].reduce(
			(total, char) => total * 32 + CROCKFORD.indexOf(char),
			0
		);
		return { ok: true, kind: 'ULID', ms };
	}

	if (!/^[0-9a-f]{8}(-?)[0-9a-f]{4}\1[0-9a-f]{4}\1[0-9a-f]{4}\1[0-9a-f]{12}$/i.test(text)) {
		return { ok: false, error: 'This is not a UUID or a ULID.' };
	}
	const hex = text.replace(/-/g, '').toLowerCase();
	if (/^0+$/.test(hex)) return { ok: true, kind: 'Nil UUID' };
	if (/^f+$/.test(hex)) return { ok: true, kind: 'Max UUID' };

	const version = hex[12];
	if (!/[89ab]/.test(hex[16]) || !UUID_VERSIONS[version]) {
		return { ok: true, kind: 'UUID without a standard version' };
	}
	const kind = `UUID v${version} (${UUID_VERSIONS[version]})`;
	if (version === '1') {
		return { ok: true, kind, ms: gregorianToMs(hex.slice(13, 16) + hex.slice(8, 12) + hex.slice(0, 8)) };
	}
	if (version === '6') return { ok: true, kind, ms: gregorianToMs(hex.slice(0, 12) + hex.slice(13, 16)) };
	if (version === '7') return { ok: true, kind, ms: parseInt(hex.slice(0, 12), 16) };
	return { ok: true, kind };
}
