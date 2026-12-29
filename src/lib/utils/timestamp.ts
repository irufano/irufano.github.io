import { offsetToMs, zoneOffset } from './date';

export type ParsedTimestamp = { ok: true; ms: number; format: string } | { ok: false; error: string };

/** Largest distance from the epoch that a Date can hold. */
const MAX_MS = 8.64e15;

const UNIX_UNITS = [
	{ below: 1e11, format: 'Unix seconds', toMs: (n: number) => Math.round(n * 1000) },
	{ below: 1e14, format: 'Unix milliseconds', toMs: Math.floor },
	{ below: 1e17, format: 'Unix microseconds', toMs: (n: number) => Math.floor(n / 1e3) },
	{ below: Infinity, format: 'Unix nanoseconds', toMs: (n: number) => Math.floor(n / 1e6) }
];

const ISO_DATE =
	/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i;

/** Converts a wall-clock time in a zone, given as if it were UTC, to the actual time. */
function wallTimeToMs(wall: number, timeZone?: string): number {
	const guess = wall - offsetToMs(zoneOffset(wall, timeZone));
	// The offset may differ at the guessed time when a clock change is near.
	return wall - offsetToMs(zoneOffset(guess, timeZone));
}

function parseIso(text: string, timeZone?: string): number {
	const match = text.match(ISO_DATE);
	if (!match) return NaN;
	const [, date, time = '00:00', seconds = '00', fraction = '', offset] = match;
	const clock = `${date}T${time}:${seconds}`;
	const wall = Date.parse(`${clock}.${fraction.slice(0, 3).padEnd(3, '0')}Z`);
	// Date.parse may roll 30 February over into March.
	if (Number.isNaN(wall) || !new Date(wall).toISOString().startsWith(clock)) return NaN;
	return offset ? wall - offsetToMs(offset) : wallTimeToMs(wall, timeZone);
}

/** Reads a Unix timestamp or a date; a date without an offset is taken to be in `timeZone`. */
export function parseTimestamp(input: string, timeZone?: string): ParsedTimestamp {
	const text = input.trim();

	if (/^[+-]?\d+(\.\d+)?$/.test(text)) {
		const number = Number(text);
		const unit = UNIX_UNITS.find(({ below }) => Math.abs(number) < below) ?? UNIX_UNITS[3];
		const ms = unit.toMs(number);
		if (Math.abs(ms) > MAX_MS) return { ok: false, error: 'This timestamp is out of range.' };
		return { ok: true, ms, format: unit.format };
	}

	const iso = parseIso(text, timeZone);
	if (!Number.isNaN(iso)) return { ok: true, ms: iso, format: 'ISO 8601 date' };

	// Browsers differ on free-form dates, so accept only the e-mail and HTTP header form.
	if (/^[a-z]{3}, .+ (GMT|UTC|[+-]\d{4})$/i.test(text)) {
		const ms = Date.parse(text);
		if (!Number.isNaN(ms)) return { ok: true, ms, format: 'RFC 2822 date' };
	}

	return {
		ok: false,
		error: 'Not a valid timestamp. Use Unix time, 2026-01-31 09:30, or an ISO 8601 date.'
	};
}
