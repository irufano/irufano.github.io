export type ViewMode = 'split' | 'code' | 'preview';

/**
 * Text-layout treatment layered on top of a theme's colors - everything
 * beyond "default" (unchanged prose flow) targets `[data-slide-layout]`
 * rules in the route's <style> block, not per-theme CSS variables.
 */
export type SlideLayout = 'default' | 'centered' | 'poster' | 'editorial' | 'compact';

export interface SlideTheme {
	id: string;
	label: string;
	/** CSS `background` value for the slide surface - a solid color or a gradient. */
	surfaceBackground: string;
	/** Solid color standing in for the background wherever a flat color is required (e.g. `color-mix`). */
	bg: string;
	fg: string;
	heading: string;
	accent: string;
	font: string;
	layout: SlideLayout;
}

export const SLIDE_THEMES: SlideTheme[] = [
	{
		id: 'default',
		label: 'Default',
		surfaceBackground: 'var(--color-bg)',
		bg: 'var(--color-bg)',
		fg: 'var(--color-fg)',
		heading: 'var(--color-fg)',
		accent: 'var(--color-accent)',
		font: 'var(--font-sans)',
		layout: 'default'
	},
	{
		id: 'midnight',
		label: 'Midnight',
		surfaceBackground: '#0f172a',
		bg: '#0f172a',
		fg: '#cbd5e1',
		heading: '#f8fafc',
		accent: '#38bdf8',
		font: 'var(--font-sans)',
		layout: 'default'
	},
	{
		id: 'paper',
		label: 'Paper',
		surfaceBackground: '#fdfdfb',
		bg: '#fdfdfb',
		fg: '#374151',
		heading: '#111827',
		accent: '#2563eb',
		font: 'Georgia, "Times New Roman", serif',
		layout: 'default'
	},
	{
		id: 'sunset',
		label: 'Sunset',
		surfaceBackground: 'linear-gradient(135deg, #f97316, #db2777)',
		bg: '#c2469a',
		fg: '#fff7ed',
		heading: '#ffffff',
		accent: '#fde047',
		font: 'var(--font-sans)',
		layout: 'default'
	},
	{
		id: 'forest',
		label: 'Forest',
		surfaceBackground: '#052e16',
		bg: '#052e16',
		fg: '#dcfce7',
		heading: '#f0fdf4',
		accent: '#4ade80',
		font: 'var(--font-sans)',
		layout: 'default'
	},
	{
		id: 'terminal',
		label: 'Terminal',
		surfaceBackground: '#0a0a0a',
		bg: '#0a0a0a',
		fg: '#4ade80',
		heading: '#86efac',
		accent: '#4ade80',
		font: 'var(--font-mono)',
		layout: 'default'
	},
	{
		id: 'zen',
		label: 'Zen',
		surfaceBackground: '#faf9f6',
		bg: '#faf9f6',
		fg: '#44403c',
		heading: '#1c1917',
		accent: '#0d9488',
		font: 'var(--font-sans)',
		layout: 'centered'
	},
	{
		id: 'spotlight',
		label: 'Spotlight',
		surfaceBackground: 'radial-gradient(circle at 50% 30%, #1f1f1f, #050505)',
		bg: '#141414',
		fg: '#f5f5f5',
		heading: '#ffffff',
		accent: '#facc15',
		font: 'var(--font-sans)',
		layout: 'poster'
	},
	{
		id: 'editorial',
		label: 'Editorial',
		surfaceBackground: '#1a1a2e',
		bg: '#1a1a2e',
		fg: '#e5e1d8',
		heading: '#ffffff',
		accent: '#e63946',
		font: 'Georgia, "Times New Roman", serif',
		layout: 'editorial'
	},
	{
		id: 'compact',
		label: 'Compact',
		surfaceBackground: 'var(--color-bg)',
		bg: 'var(--color-bg)',
		fg: 'var(--color-fg)',
		heading: 'var(--color-fg)',
		accent: 'var(--color-accent)',
		font: 'var(--font-sans)',
		layout: 'compact'
	}
];

export const DEFAULT_SLIDE_THEME = SLIDE_THEMES[0].id;

export const SLIDE_EXAMPLE = `# Slide Viewer

A quick tour of what this tool can do.

Separate slides with a blank line, a line containing only \`---\`, and another blank line.

---

## Markdown, as usual

- Headings, lists, and **bold** / _italic_ text
- Fenced code blocks with syntax highlighting
- Tables, callouts, and math

\`\`\`js
function hello(name) {
	console.log(\`Hello, \${name}!\`);
}
\`\`\`

---

## Math works too

$$
E = mc^2
$$

> [!TIP]
> Use the arrow keys (or click the edges) to move between slides in Present mode.

---

## Diagrams

\`\`\`mermaid
graph TD
	A[Write Markdown] --> B[Split on ---]
	B --> C[Present fullscreen]
\`\`\`

---

## Thanks!

Press **Present** to try fullscreen mode.
`;

/**
 * Splits raw markdown into slides on a `---` thematic-break line, but only
 * when it sits on its own line preceded by a blank line - this keeps setext
 * headings (`Title\n---`) from being misread as a slide boundary.
 */
export function splitSlides(markdown: string): string[] {
	const lines = markdown.replace(/\r\n/g, '\n').split('\n');
	const slides: string[] = [];
	let current: string[] = [];

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const isSeparator = /^-{3,}\s*$/.test(line);
		const precededByBlank = i === 0 || lines[i - 1].trim() === '';

		if (isSeparator && precededByBlank) {
			slides.push(current.join('\n'));
			current = [];
			continue;
		}
		current.push(line);
	}
	slides.push(current.join('\n'));

	const trimmed = slides.map((slide) => slide.trim()).filter((slide) => slide.length > 0);
	return trimmed.length > 0 ? trimmed : [''];
}

const STORAGE_KEY = 'tools:md-slide-viewer';

type PersistedState = {
	code: string;
	viewMode: ViewMode;
	currentSlide: number;
	theme: string;
};

function loadPersisted(): PersistedState {
	const fallback: PersistedState = {
		code: SLIDE_EXAMPLE,
		viewMode: 'split',
		currentSlide: 0,
		theme: DEFAULT_SLIDE_THEME
	};

	if (typeof localStorage === 'undefined') return fallback;

	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		return {
			code: typeof parsed.code === 'string' ? parsed.code : fallback.code,
			viewMode:
				parsed.viewMode === 'split' || parsed.viewMode === 'code' || parsed.viewMode === 'preview'
					? parsed.viewMode
					: fallback.viewMode,
			currentSlide:
				typeof parsed.currentSlide === 'number' && Number.isFinite(parsed.currentSlide)
					? Math.max(0, Math.floor(parsed.currentSlide))
					: fallback.currentSlide,
			theme:
				typeof parsed.theme === 'string' && SLIDE_THEMES.some((t) => t.id === parsed.theme)
					? parsed.theme
					: fallback.theme
		};
	} catch {
		return fallback;
	}
}

export const slideViewerState = $state(loadPersisted());

export function saveSlideViewerState() {
	if (typeof localStorage === 'undefined') return;

	const payload: PersistedState = {
		code: slideViewerState.code,
		viewMode: slideViewerState.viewMode,
		currentSlide: slideViewerState.currentSlide,
		theme: slideViewerState.theme
	};

	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
	} catch {
		// storage unavailable or full - ignore
	}
}
