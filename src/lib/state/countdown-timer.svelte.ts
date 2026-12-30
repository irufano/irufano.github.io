/**
 * Countdown Timer settings, shared by the tool, the MD Slide Viewer and the `/countdown` page that
 * the materials toolbar opens: changing them in one changes them everywhere.
 */
export const DEFAULT_COUNTDOWN_SECONDS = 3;
export const MIN_COUNTDOWN_SECONDS = 1;
// 23:59:59 - the duration inputs are hours/minutes/seconds, clock-style
export const MAX_COUNTDOWN_SECONDS = 23 * 3600 + 59 * 60 + 59;

/** "digital" ticks like a clock (05, 1:05, 1:05:30); "verbose" spells out units (1h 5m 30s). */
export type CountdownStyle = 'digital' | 'verbose';

export type CountdownPosition =
	| 'top-left'
	| 'top'
	| 'top-right'
	| 'left'
	| 'center'
	| 'right'
	| 'bottom-left'
	| 'bottom'
	| 'bottom-right';

export const COUNTDOWN_POSITIONS: CountdownPosition[] = [
	'top-left',
	'top',
	'top-right',
	'left',
	'center',
	'right',
	'bottom-left',
	'bottom',
	'bottom-right'
];

export const DEFAULT_COUNTDOWN_POSITION: CountdownPosition = 'center';

const OPPOSITE_COUNTDOWN_POSITION: Record<CountdownPosition, CountdownPosition> = {
	'top-left': 'bottom-right',
	top: 'bottom',
	'top-right': 'bottom-left',
	left: 'right',
	// center has no true opposite corner - bottom is the least likely spot
	// for the timer's own text to reach, so it stays clear of it
	center: 'bottom',
	right: 'left',
	'bottom-left': 'top-right',
	bottom: 'top',
	'bottom-right': 'top-left'
};

/** The screen slot diagonally/edge-opposite a countdown position - where the music visualizer goes so it never overlaps the timer text. */
export function oppositeCountdownPosition(pos: CountdownPosition): CountdownPosition {
	return OPPOSITE_COUNTDOWN_POSITION[pos];
}

export type CountdownVisualizerStyle = 'bars' | 'wave' | 'pulse';

export interface CountdownVisualizerOption {
	id: CountdownVisualizerStyle;
	label: string;
}

export const COUNTDOWN_VISUALIZER_STYLES: CountdownVisualizerOption[] = [
	{ id: 'bars', label: 'Bars' },
	{ id: 'wave', label: 'Wave' },
	{ id: 'pulse', label: 'Pulse' }
];

export const DEFAULT_COUNTDOWN_VISUALIZER_STYLE: CountdownVisualizerStyle = 'bars';

/** Falls back to the opposite side, so it never starts out overlapping the timer. */
export const DEFAULT_COUNTDOWN_VISUALIZER_POSITION: CountdownPosition =
	oppositeCountdownPosition(DEFAULT_COUNTDOWN_POSITION);

export type CountdownBgAnimationStyle = 'gradient' | 'aurora' | 'ripple' | 'particles' | 'pixel';

export interface CountdownBgAnimationOption {
	id: CountdownBgAnimationStyle;
	label: string;
}

export const COUNTDOWN_BG_ANIMATION_STYLES: CountdownBgAnimationOption[] = [
	{ id: 'gradient', label: 'Gradient' },
	{ id: 'aurora', label: 'Aurora' },
	{ id: 'ripple', label: 'Ripple' },
	{ id: 'particles', label: 'Particles' },
	{ id: 'pixel', label: 'Pixel' }
];

export const DEFAULT_COUNTDOWN_BG_ANIMATION_STYLE: CountdownBgAnimationStyle = 'gradient';

export interface CountdownFont {
	id: string;
	label: string;
	value: string;
}

export const COUNTDOWN_FONTS: CountdownFont[] = [
	{ id: 'sans', label: 'Sans', value: 'var(--font-sans)' },
	{ id: 'mono', label: 'Mono', value: 'var(--font-mono)' },
	{ id: 'serif', label: 'Serif', value: 'Georgia, "Times New Roman", serif' }
];

export const DEFAULT_COUNTDOWN_FONT = COUNTDOWN_FONTS[1].id;

/**
 * Pulls the video ID out of the common YouTube URL shapes (watch, youtu.be,
 * embed, shorts), ignoring extra query params like playlist or timestamp.
 * Returns null if the string isn't a recognizable YouTube URL.
 */
export function extractYouTubeId(url: string): string | null {
	const trimmed = url.trim();
	if (!trimmed) return null;
	const match = trimmed.match(
		/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/
	);
	return match ? match[1] : null;
}

/** Reads a `t=`/`start=` timestamp (seconds, or `1h2m3s` style) off a YouTube URL, if present. */
export function extractYouTubeStart(url: string): number {
	const match = url.match(/[?&](?:t|start)=([\w]+)/);
	if (!match) return 0;
	const raw = match[1];
	if (/^\d+$/.test(raw)) return parseInt(raw, 10);
	const hms = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
	if (!hms) return 0;
	const [, h, m, s] = hms;
	return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
}

/** The playable videos among the music URLs, in their order. */
export function youTubeTracks(urls: string[]): { id: string; start: number }[] {
	return urls.flatMap((url) => {
		const id = extractYouTubeId(url);
		return id ? [{ id, start: extractYouTubeStart(url) }] : [];
	});
}

/** Saved URLs, or the one saved before there could be several; always at least one field. */
function parseMusicUrls(saved: unknown, single: unknown): string[] {
	const urls = (Array.isArray(saved) ? saved : [single]).filter((url) => typeof url === 'string');
	return urls.length ? urls : [''];
}

export const DEFAULT_HIGHLIGHT_SECONDS = 8;
export const MIN_HIGHLIGHT_SECONDS = 1;
export const MAX_HIGHLIGHT_SECONDS = 3600;
export const DEFAULT_HIGHLIGHT_POSITION: CountdownPosition = 'bottom-right';

// what fits the highlight card
export const MAX_HIGHLIGHT_HEADING_LENGTH = 40;
export const MAX_HIGHLIGHT_TITLE_LENGTH = 50;
export const MAX_HIGHLIGHT_DESCRIPTION_LENGTH = 220;

export const DEFAULT_TEXT_POSITION: CountdownPosition = 'top-left';
export const MAX_TEXT_TITLE_LENGTH = 50;
export const MAX_TEXT_DESCRIPTION_LENGTH = 140;

export interface Highlight {
	title: string;
	description?: string;
	imageUrl?: string;
	/** Seconds on screen, in place of the shared setting. */
	duration?: number;
}

export const HIGHLIGHT_EXAMPLE = JSON.stringify(
	[
		{
			title: 'Workshop Caching',
			description: 'Sabtu, 10.00 WIB. Bawa laptop.',
			imageUrl: '/og-image.png'
		},
		{ title: 'Materi berikutnya', description: '003 - Database Scaling', duration: 15 }
	],
	null,
	2
);

/** Reads the pasted JSON list; `error` says what to fix, and then nothing is shown. */
export function parseHighlights(json: string): { items: Highlight[]; error?: string } {
	if (!json.trim()) return { items: [] };
	let list: unknown;
	try {
		list = JSON.parse(json);
	} catch {
		return { items: [], error: 'Not valid JSON.' };
	}
	if (!Array.isArray(list)) return { items: [], error: 'Must be a list: [ { "title": "..." } ]' };

	const items: Highlight[] = [];
	for (const [i, item] of list.entries()) {
		const { title, description, imageUrl, duration } = (item ?? {}) as Record<string, unknown>;
		const fail = (reason: string) => ({ items: [], error: `Item ${i + 1}: ${reason}` });
		if (typeof title !== 'string' || !title.trim()) return fail('"title" is required.');
		if (description !== undefined && typeof description !== 'string') {
			return fail('"description" must be text.');
		}
		if (title.length > MAX_HIGHLIGHT_TITLE_LENGTH) {
			return fail(`"title" is ${title.length} characters, max ${MAX_HIGHLIGHT_TITLE_LENGTH}.`);
		}
		if (description && description.length > MAX_HIGHLIGHT_DESCRIPTION_LENGTH) {
			return fail(
				`"description" is ${description.length} characters, max ${MAX_HIGHLIGHT_DESCRIPTION_LENGTH}.`
			);
		}
		if (imageUrl !== undefined && typeof imageUrl !== 'string') {
			return fail('"imageUrl" must be text.');
		}
		if (
			duration !== undefined &&
			!(typeof duration === 'number' && duration >= MIN_HIGHLIGHT_SECONDS && duration <= MAX_HIGHLIGHT_SECONDS)
		) {
			return fail(`"duration" must be ${MIN_HIGHLIGHT_SECONDS}-${MAX_HIGHLIGHT_SECONDS} seconds.`);
		}
		items.push({ title, description, imageUrl, duration });
	}
	return { items };
}

/** The chosen slot, unless something placed before is in it: then the first free one. */
export function freePosition(wanted: CountdownPosition, taken: CountdownPosition[]): CountdownPosition {
	const order: CountdownPosition[] = [wanted, ...COUNTDOWN_POSITIONS];
	return order.find((pos) => !taken.includes(pos)) ?? wanted;
}

/** The highlight is tall: at the top or bottom it takes two slots of its column, in the middle all three. */
export function highlightCells(position: CountdownPosition): CountdownPosition[] {
	const column = position.endsWith('left') ? 'left' : position.endsWith('right') ? 'right' : 'center';
	const slotAt = (row: 'top' | 'bottom') =>
		(column === 'center' ? row : `${row}-${column}`) as CountdownPosition;
	if (position.startsWith('top')) return [slotAt('top'), column];
	if (position.startsWith('bottom')) return [column, slotAt('bottom')];
	return [slotAt('top'), column, slotAt('bottom')];
}

/** The chosen position, or if something else is in its slots the first one that is free. */
export function freeHighlightPosition(
	wanted: CountdownPosition,
	taken: CountdownPosition[]
): CountdownPosition {
	const order: CountdownPosition[] = [wanted, 'bottom-right', 'bottom-left', 'top-right', 'top-left', 'bottom', 'top'];
	return order.find((pos) => highlightCells(pos).every((cell) => !taken.includes(cell))) ?? wanted;
}

/**
 * Where to go when the countdown ends: a web address or a path on this site. Anything else
 * (`javascript:` and friends, or a bare domain that would be read as a path) is null.
 */
export function parseRedirectUrl(value: string): string | null {
	const text = value.trim();
	if (!/^(https?:\/\/|\/)/i.test(text)) return null;
	try {
		return new URL(text, location.origin).href;
	} catch {
		return null;
	}
}

/** The look of the running screen. Each has its own background animations. */
export type CountdownTheme = 'classic' | 'brutalism' | 'soft';
export const COUNTDOWN_THEMES: { id: CountdownTheme; label: string }[] = [
	{ id: 'classic', label: 'Classic' },
	// the look of the materials (System Design): paper, black lines, hard shadows
	{ id: 'brutalism', label: 'Brutalism' },
	{ id: 'soft', label: 'Soft' }
];

export type CountdownSoftAnimationStyle = 'blobs' | 'waves' | 'glow' | 'bubbles' | 'shapes';
export const COUNTDOWN_SOFT_ANIMATION_STYLES: { id: CountdownSoftAnimationStyle; label: string }[] = [
	{ id: 'blobs', label: 'Blobs' },
	{ id: 'waves', label: 'Waves' },
	{ id: 'glow', label: 'Glow' },
	{ id: 'bubbles', label: 'Bubbles' },
	{ id: 'shapes', label: 'Shapes' }
];

export type CountdownBrutalAnimationStyle = 'grid' | 'stripes' | 'shapes' | 'dashes';
export const COUNTDOWN_BRUTAL_ANIMATION_STYLES: {
	id: CountdownBrutalAnimationStyle;
	label: string;
}[] = [
	{ id: 'grid', label: 'Grid' },
	{ id: 'stripes', label: 'Stripes' },
	{ id: 'shapes', label: 'Shapes' },
	{ id: 'dashes', label: 'Dashes' }
];

export function secondsToHMS(total: number): { h: number; m: number; s: number } {
	const clamped = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
	return {
		h: Math.floor(clamped / 3600),
		m: Math.floor((clamped % 3600) / 60),
		s: clamped % 60
	};
}

// short human label for tooltips, e.g. "1h 5m" or "45s"
export function formatDurationLabel(totalSeconds: number): string {
	if (!Number.isFinite(totalSeconds)) return '-';
	const { h, m, s } = secondsToHMS(totalSeconds);
	const parts: string[] = [];
	if (h) parts.push(`${h}h`);
	if (m) parts.push(`${m}m`);
	if (s || parts.length === 0) parts.push(`${s}s`);
	return parts.join(' ');
}

const STORAGE_KEY = 'countdown';
// the settings used to be saved as part of the slide viewer's state, under the same names
const LEGACY_STORAGE_KEY = 'tools:md-slide-viewer';

type CountdownSettings = {
	countdownEnabled: boolean;
	countdownSeconds: number;
	countdownTheme: CountdownTheme;
	countdownStyle: CountdownStyle;
	countdownPosition: CountdownPosition;
	countdownFont: string;
	countdownMusicEnabled: boolean;
	// played in this order, over and over until the countdown ends
	countdownMusicUrls: string[];
	countdownVisualizerEnabled: boolean;
	countdownVisualizerStyle: CountdownVisualizerStyle;
	countdownVisualizerPosition: CountdownPosition;
	countdownBgAnimationEnabled: boolean;
	// the chosen background animations of each style, from the back layer to the front one
	countdownBgAnimationLayers: CountdownBgAnimationStyle[];
	countdownBrutalAnimationLayers: CountdownBrutalAnimationStyle[];
	countdownSoftAnimationLayers: CountdownSoftAnimationStyle[];
	countdownHighlightEnabled: boolean;
	countdownHighlightTitle: string;
	countdownHighlightJson: string;
	countdownHighlightSeconds: number;
	countdownHighlightPosition: CountdownPosition;
	countdownTextEnabled: boolean;
	countdownTextTitle: string;
	countdownTextDescription: string;
	countdownTextPosition: CountdownPosition;
	// used by the Countdown Timer tool only
	countdownRedirectUrl: string;
};

/** Saved layers, or the one animation saved before there could be several. */
function parseLayers<T extends string>(
	saved: unknown,
	single: unknown,
	options: { id: T }[],
	fallback: T[]
): T[] {
	const known = (id: unknown): id is T => options.some((o) => o.id === id);
	if (Array.isArray(saved)) return [...new Set(saved.filter(known))];
	if (single === 'grid-shapes') return ['grid', 'shapes'] as string[] as T[];
	return known(single) ? [single] : fallback;
}

function loadCountdown(): CountdownSettings {
	const fallback: CountdownSettings = {
		countdownEnabled: false,
		countdownSeconds: DEFAULT_COUNTDOWN_SECONDS,
		countdownStyle: 'digital',
		countdownPosition: DEFAULT_COUNTDOWN_POSITION,
		countdownFont: DEFAULT_COUNTDOWN_FONT,
		countdownMusicEnabled: false,
		countdownMusicUrls: [''],
		countdownVisualizerEnabled: false,
		countdownVisualizerStyle: DEFAULT_COUNTDOWN_VISUALIZER_STYLE,
		countdownVisualizerPosition: DEFAULT_COUNTDOWN_VISUALIZER_POSITION,
		countdownBgAnimationEnabled: false,
		countdownBgAnimationLayers: [DEFAULT_COUNTDOWN_BG_ANIMATION_STYLE],
		countdownTheme: 'classic',
		countdownBrutalAnimationLayers: ['grid'],
		countdownSoftAnimationLayers: ['blobs'],
		countdownHighlightEnabled: false,
		countdownHighlightTitle: '',
		countdownHighlightJson: '',
		countdownHighlightSeconds: DEFAULT_HIGHLIGHT_SECONDS,
		countdownHighlightPosition: DEFAULT_HIGHLIGHT_POSITION,
		countdownTextEnabled: false,
		countdownTextTitle: '',
		countdownTextDescription: '',
		countdownTextPosition: DEFAULT_TEXT_POSITION,
		countdownRedirectUrl: ''
	};

	if (typeof localStorage === 'undefined') return fallback;

	try {
		const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		return {
			countdownEnabled:
				typeof parsed.countdownEnabled === 'boolean'
					? parsed.countdownEnabled
					: fallback.countdownEnabled,
			countdownSeconds:
				typeof parsed.countdownSeconds === 'number' && Number.isFinite(parsed.countdownSeconds)
					? Math.min(
							MAX_COUNTDOWN_SECONDS,
							Math.max(MIN_COUNTDOWN_SECONDS, Math.round(parsed.countdownSeconds))
						)
					: fallback.countdownSeconds,
			countdownTheme: COUNTDOWN_THEMES.some((t) => t.id === parsed.countdownTheme)
				? parsed.countdownTheme
				: fallback.countdownTheme,
			countdownSoftAnimationLayers: parseLayers(
				parsed.countdownSoftAnimationLayers,
				undefined,
				COUNTDOWN_SOFT_ANIMATION_STYLES,
				fallback.countdownSoftAnimationLayers
			),
			countdownBrutalAnimationLayers: parseLayers(
				parsed.countdownBrutalAnimationLayers,
				parsed.countdownBrutalAnimationStyle,
				COUNTDOWN_BRUTAL_ANIMATION_STYLES,
				fallback.countdownBrutalAnimationLayers
			),
			countdownStyle:
				parsed.countdownStyle === 'digital' || parsed.countdownStyle === 'verbose'
					? parsed.countdownStyle
					: fallback.countdownStyle,
			countdownPosition: COUNTDOWN_POSITIONS.includes(parsed.countdownPosition)
				? parsed.countdownPosition
				: fallback.countdownPosition,
			countdownFont:
				typeof parsed.countdownFont === 'string' &&
				COUNTDOWN_FONTS.some((f) => f.id === parsed.countdownFont)
					? parsed.countdownFont
					: fallback.countdownFont,
			countdownMusicEnabled:
				typeof parsed.countdownMusicEnabled === 'boolean'
					? parsed.countdownMusicEnabled
					: fallback.countdownMusicEnabled,
			countdownMusicUrls: parseMusicUrls(parsed.countdownMusicUrls, parsed.countdownMusicUrl),
			countdownVisualizerEnabled:
				typeof parsed.countdownVisualizerEnabled === 'boolean'
					? parsed.countdownVisualizerEnabled
					: fallback.countdownVisualizerEnabled,
			countdownVisualizerStyle: COUNTDOWN_VISUALIZER_STYLES.some(
				(s) => s.id === parsed.countdownVisualizerStyle
			)
				? parsed.countdownVisualizerStyle
				: fallback.countdownVisualizerStyle,
			countdownVisualizerPosition: COUNTDOWN_POSITIONS.includes(parsed.countdownVisualizerPosition)
				? parsed.countdownVisualizerPosition
				: fallback.countdownVisualizerPosition,
			countdownBgAnimationEnabled:
				typeof parsed.countdownBgAnimationEnabled === 'boolean'
					? parsed.countdownBgAnimationEnabled
					: fallback.countdownBgAnimationEnabled,
			countdownBgAnimationLayers: parseLayers(
				parsed.countdownBgAnimationLayers,
				parsed.countdownBgAnimationStyle,
				COUNTDOWN_BG_ANIMATION_STYLES,
				fallback.countdownBgAnimationLayers
			),
			countdownHighlightEnabled:
				typeof parsed.countdownHighlightEnabled === 'boolean'
					? parsed.countdownHighlightEnabled
					: fallback.countdownHighlightEnabled,
			countdownHighlightTitle:
				typeof parsed.countdownHighlightTitle === 'string'
					? parsed.countdownHighlightTitle
					: fallback.countdownHighlightTitle,
			countdownHighlightJson:
				typeof parsed.countdownHighlightJson === 'string'
					? parsed.countdownHighlightJson
					: fallback.countdownHighlightJson,
			countdownHighlightSeconds:
				typeof parsed.countdownHighlightSeconds === 'number' &&
				Number.isFinite(parsed.countdownHighlightSeconds)
					? Math.min(
							MAX_HIGHLIGHT_SECONDS,
							Math.max(MIN_HIGHLIGHT_SECONDS, parsed.countdownHighlightSeconds)
						)
					: fallback.countdownHighlightSeconds,
			countdownHighlightPosition: COUNTDOWN_POSITIONS.includes(parsed.countdownHighlightPosition)
				? parsed.countdownHighlightPosition
				: fallback.countdownHighlightPosition,
			countdownTextEnabled:
				typeof parsed.countdownTextEnabled === 'boolean'
					? parsed.countdownTextEnabled
					: fallback.countdownTextEnabled,
			countdownTextTitle:
				typeof parsed.countdownTextTitle === 'string'
					? parsed.countdownTextTitle.slice(0, MAX_TEXT_TITLE_LENGTH)
					: fallback.countdownTextTitle,
			countdownTextDescription:
				typeof parsed.countdownTextDescription === 'string'
					? parsed.countdownTextDescription.slice(0, MAX_TEXT_DESCRIPTION_LENGTH)
					: fallback.countdownTextDescription,
			countdownTextPosition: COUNTDOWN_POSITIONS.includes(parsed.countdownTextPosition)
				? parsed.countdownTextPosition
				: fallback.countdownTextPosition,
			countdownRedirectUrl:
				typeof parsed.countdownRedirectUrl === 'string'
					? parsed.countdownRedirectUrl
					: fallback.countdownRedirectUrl
		};
	} catch {
		return fallback;
	}
}

export const countdown = $state(loadCountdown());

export function saveCountdown() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(countdown));
	} catch {
		// storage unavailable or full - ignore
	}
}

// at once, before the slide viewer next saves and drops the legacy fields
saveCountdown();

const ANIMATIONS = {
	classic: { key: 'countdownBgAnimationLayers', options: COUNTDOWN_BG_ANIMATION_STYLES },
	brutalism: { key: 'countdownBrutalAnimationLayers', options: COUNTDOWN_BRUTAL_ANIMATION_STYLES },
	soft: { key: 'countdownSoftAnimationLayers', options: COUNTDOWN_SOFT_ANIMATION_STYLES }
} as const;

/** The current style's background animations: what it offers, and what's chosen, back first. */
export function themeAnimations(): {
	options: { id: string; label: string }[];
	layers: string[];
	set: (next: string[]) => void;
} {
	const { key, options } = ANIMATIONS[countdown.countdownTheme];
	return {
		options: [...options],
		layers: countdown[key],
		set: (next) => Object.assign(countdown, { [key]: next })
	};
}
