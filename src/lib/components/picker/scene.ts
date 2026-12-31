import { randomInt } from '#lib/utils/random.ts';

export type SceneMode = 'rocket' | 'bomb' | 'fishing';

export type Entrant = { name: string; color: string; seed: number };

/** What a scene draws: the entrants on stage and which of them was already picked. */
export type Cast = { entrants: Entrant[]; winner: number; others: number };

export const MAX_ON_STAGE = 40;

export const DURATION: Record<SceneMode, number> = {
	rocket: 16000,
	bomb: 6500,
	fishing: 15000
};

const COLORS = [
	'#f87171',
	'#fb923c',
	'#facc15',
	'#4ade80',
	'#22d3ee',
	'#60a5fa',
	'#c084fc',
	'#f472b6'
];

/** Puts the winner and random others, up to MAX_ON_STAGE, from the pool on stage, in random order. */
export function makeCast(pool: string[], winnerIndex: number): Cast {
	const rest = pool.filter((_, i) => i !== winnerIndex);
	const names: string[] = [];
	while (rest.length && names.length < MAX_ON_STAGE - 1) {
		names.push(...rest.splice(randomInt(rest.length), 1));
	}
	const winner = randomInt(names.length + 1);
	names.splice(winner, 0, pool[winnerIndex]);
	return {
		entrants: names.map((name, i) => ({ name, color: COLORS[i % COLORS.length], seed: randomInt(1000) / 1000 })),
		winner,
		others: pool.length - names.length
	};
}

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const short = (name: string, max = 9) =>
	name.length > max ? `${name.slice(0, max - 1)}…` : name;

/** Horizontal position of lane `i` when `count` lanes share the stage; a crowd overlaps. */
export const laneX = (i: number, count: number) =>
	320 + (i - (count - 1) / 2) * Math.min(76, 560 / Math.max(1, count - 1));

/** Name rows under the lanes: neighbours alternate rows so that a crowd stays readable. */
export const labelRows = (count: number) => Math.ceil(count / 8);