import { Cron } from 'croner';
import cronstrue from 'cronstrue';

export type CronField = { label: string; value: string; range: string };

export type ParsedCron =
	| {
			ok: true;
			description: string;
			fields: CronField[];
			/** Both day fields are set, which cron treats as "either one matches". */
			eitherDay: boolean;
			nextRuns: (from: number) => number[];
	  }
	| { ok: false; error: string };

export type CronRepeat =
	| 'once'
	| 'hourly'
	| 'daily'
	| 'weekdays'
	| 'weekly'
	| 'monthly'
	| 'yearly';

/** Builds the expression for a `datetime-local` value; empty until the value is complete. */
export function toCron(dateTime: string, repeat: CronRepeat): string {
	const match = dateTime.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
	if (!match) return '';
	const [year, month, day, hour, minute] = match.slice(1).map(Number);
	const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
	return {
		// Only the seven-field form can name a year.
		once: `0 ${minute} ${hour} ${day} ${month} * ${year}`,
		hourly: `${minute} * * * *`,
		daily: `${minute} ${hour} * * *`,
		weekdays: `${minute} ${hour} * * 1-5`,
		weekly: `${minute} ${hour} * * ${weekday}`,
		monthly: `${minute} ${hour} ${day} * *`,
		yearly: `${minute} ${hour} ${day} ${month} *`
	}[repeat];
}

const RUN_COUNT = 10;

const SECOND = { label: 'Second', range: '0-59' };
const STANDARD_FIELDS = [
	{ label: 'Minute', range: '0-59' },
	{ label: 'Hour', range: '0-23' },
	{ label: 'Day of month', range: '1-31' },
	{ label: 'Month', range: '1-12 or JAN-DEC' },
	{ label: 'Day of week', range: '0-7 or SUN-SAT' }
];
const YEAR = { label: 'Year', range: '1-9999' };

function splitFields(expression: string): CronField[] {
	// Nicknames such as @daily have no fields.
	if (expression.startsWith('@')) return [];
	const values = expression.split(/\s+/);
	const fields = [
		...(values.length > 5 ? [SECOND] : []),
		...STANDARD_FIELDS,
		...(values.length > 6 ? [YEAR] : [])
	];
	return fields.map((field, i) => ({ ...field, value: values[i] }));
}

export function parseCron(input: string, timeZone?: string): ParsedCron {
	const expression = input.trim();
	try {
		// Without a callback, Cron only calculates dates and starts no timer.
		const cron = new Cron(expression, { timezone: timeZone, sloppyRanges: true });
		const fields = splitFields(expression);
		const dayFields = fields.filter(({ label }) => label.startsWith('Day'));
		return {
			ok: true,
			description: cronstrue.toString(expression, { use24HourTimeFormat: true }),
			fields,
			eitherDay: dayFields.length > 0 && dayFields.every(({ value }) => !/^[*?]$/.test(value)),
			nextRuns: (from) => cron.nextRuns(RUN_COUNT, new Date(from)).map((run) => run.getTime())
		};
	} catch (e) {
		// cronstrue throws plain strings, croner throws errors.
		const message = e instanceof Error ? e.message : String(e);
		return { ok: false, error: message.replace(/^(CronPattern|Error): /, '') };
	}
}
