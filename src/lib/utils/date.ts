export function formatDate(date: string): string {
	if (!date) return '';
	return new Date(date).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});
}

/** Formats a time in an IANA zone; an undefined zone means the browser's own. */
export function formatInZone(ms: number, timeZone?: string): string {
	return new Date(ms).toLocaleString('en-US', {
		timeZone,
		weekday: 'short',
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hourCycle: 'h23'
	});
}

/** The zone's UTC offset at the given time, as `+07:00` (some historical offsets add seconds). */
export function zoneOffset(ms: number, timeZone?: string): string {
	const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
		.formatToParts(ms)
		.find((part) => part.type === 'timeZoneName')?.value;
	return name?.replace('GMT', '') || '+00:00';
}

/** Turns an offset such as `+07:00`, `+0700` or `Z` into milliseconds. */
export function offsetToMs(offset: string): number {
	const [, sign, hours, minutes, seconds] =
		offset.match(/^([+-])(\d{2}):?(\d{2})(?::?(\d{2}))?$/) ?? [];
	if (!sign) return 0;
	const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds ?? 0);
	return (sign === '-' ? -total : total) * 1000;
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 31_557_600_000],
	['month', 2_629_800_000],
	['day', 86_400_000],
	['hour', 3_600_000],
	['minute', 60_000],
	['second', 1000]
];

export function formatRelative(ms: number, now: number): string {
	const diff = ms - now;
	const unit = RELATIVE_UNITS.find(([, size]) => Math.abs(diff) >= size);
	if (!unit) return 'now';
	return new Intl.RelativeTimeFormat('en').format(Math.trunc(diff / unit[1]), unit[0]);
}
