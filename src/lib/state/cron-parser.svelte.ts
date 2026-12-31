import type { CronRepeat } from '#lib/utils/cron.ts';

export const CRON_PRESETS = [
	{ label: 'Every 5 minutes', expression: '*/5 * * * *' },
	{ label: 'Hourly', expression: '0 * * * *' },
	{ label: 'Daily at midnight', expression: '0 0 * * *' },
	{ label: 'Weekdays at 09:00', expression: '0 9 * * 1-5' },
	{ label: 'First day of the month', expression: '0 0 1 * *' },
	{ label: 'Last day of the month', expression: '0 0 L * *' }
];

export const cronParserState = $state({
	mode: 'explain' as 'explain' | 'build',
	input: '',
	/** `datetime-local` value the expression is built from. */
	dateTime: '',
	repeat: 'daily' as CronRepeat,
	/** IANA name; empty means the browser's time zone. */
	timeZone: ''
});
