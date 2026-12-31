import CaseSensitive from '@lucide/svelte/icons/case-sensitive';
import Lock from '@lucide/svelte/icons/lock';
import FolderTree from '@lucide/svelte/icons/folder-tree';
import Dices from '@lucide/svelte/icons/dices';
import CodeXml from '@lucide/svelte/icons/code-xml';
import FileText from '@lucide/svelte/icons/file-text';
import Presentation from '@lucide/svelte/icons/presentation';
import PenLine from '@lucide/svelte/icons/pen-line';
import Braces from '@lucide/svelte/icons/braces';
import Binary from '@lucide/svelte/icons/binary';
import KeyRound from '@lucide/svelte/icons/key-round';
import RegexIcon from '@lucide/svelte/icons/regex';
import Hash from '@lucide/svelte/icons/hash';
import Palette from '@lucide/svelte/icons/palette';
import Image from '@lucide/svelte/icons/image';
import Table from '@lucide/svelte/icons/table';
import Type from '@lucide/svelte/icons/type';
import FileCode from '@lucide/svelte/icons/file-code';
import Shield from '@lucide/svelte/icons/shield';
import Sparkles from '@lucide/svelte/icons/sparkles';
import FileJson from '@lucide/svelte/icons/file-json';
import Diff from '@lucide/svelte/icons/diff';
import CaseUpper from '@lucide/svelte/icons/case-upper';
import ListFilter from '@lucide/svelte/icons/list-filter';
import ScanSearch from '@lucide/svelte/icons/scan-search';
import FileCog from '@lucide/svelte/icons/file-cog';
import Clock from '@lucide/svelte/icons/clock';
import CalendarClock from '@lucide/svelte/icons/calendar-clock';
import SwatchBook from '@lucide/svelte/icons/swatch-book';
import ImageDown from '@lucide/svelte/icons/image-down';
import AppWindow from '@lucide/svelte/icons/app-window';
import Proportions from '@lucide/svelte/icons/proportions';
import Dice5 from '@lucide/svelte/icons/dice-5';
import PenTool from '@lucide/svelte/icons/pen-tool';
import Link from '@lucide/svelte/icons/link';
import IdCard from '@lucide/svelte/icons/id-card';
import Vault from '@lucide/svelte/icons/vault';
import FileBadge from '@lucide/svelte/icons/file-badge';
import Timer from '@lucide/svelte/icons/timer';
import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';
import type { Component } from 'svelte';

export const TOOL_CATEGORIES = ['Text', 'Code & Data', 'Encoding & Security', 'Design', 'Random'] as const;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export const CATEGORY_ICONS: Record<ToolCategory, Component<{ class?: string }>> = {
	Text: Type,
	'Code & Data': FileCode,
	'Encoding & Security': Shield,
	Design: PenTool,
	Random: Sparkles
};

export type Tool = {
	slug: string;
	label: string;
	/** For the sidebar, when the label is too long to fit on one line there. */
	shortLabel?: string;
	description: string;
	icon: Component<{ class?: string }>;
	category: ToolCategory;
	tags: string[];
};

export const TOOLS: Tool[] = [
	{
		slug: 'character-counter',
		label: 'Character Counter',
		description: 'Count characters, words, and lines in your text.',
		icon: CaseSensitive,
		category: 'Text',
		tags: ['count', 'words', 'lines']
	},
	{
		slug: 'case-converter',
		label: 'Case Converter',
		description: 'Convert text to camelCase, snake_case, kebab-case, Title Case, and more at once.',
		icon: CaseUpper,
		category: 'Text',
		tags: ['camelcase', 'snake-case', 'naming']
	},
	{
		slug: 'line-tools',
		label: 'Line Tools',
		description: 'Sort, deduplicate, trim, wrap, split, and join lines of text.',
		icon: ListFilter,
		category: 'Text',
		tags: ['sort', 'unique', 'join']
	},
	{
		slug: 'text-compare',
		label: 'Text Compare',
		description: 'Compare two texts and see added, removed, and changed words highlighted.',
		icon: Diff,
		category: 'Text',
		tags: ['diff', 'compare']
	},
	{
		slug: 'invisible-characters',
		label: 'Invisible Character Detector',
		shortLabel: 'Invisible Chars',
		description:
			'Find and remove zero-width characters, special spaces, smart quotes, and lookalike letters.',
		icon: ScanSearch,
		category: 'Text',
		tags: ['unicode', 'zero-width', 'clean']
	},
	{
		slug: 'regex-tester',
		label: 'Regex Tester',
		description: 'Test a regular expression against a string and see matches highlighted.',
		icon: RegexIcon,
		category: 'Text',
		tags: ['regex', 'match']
	},
	{
		slug: 'tree-md-generator',
		label: 'Tree MD Generator',
		description: 'Generate a markdown directory tree from a file list.',
		icon: FolderTree,
		category: 'Text',
		tags: ['markdown', 'tree']
	},
	{
		slug: 'table-md-generator',
		label: 'Table MD Generator',
		description: 'Turn CSV, TSV, delimited data, or DBeaver results into a clean Markdown table.',
		icon: Table,
		category: 'Text',
		tags: ['markdown', 'csv', 'tsv', 'dbeaver']
	},
	{
		slug: 'json-formatter',
		label: 'JSON Formatter',
		description: 'Format, validate, and minify JSON with instant error feedback.',
		icon: Braces,
		category: 'Code & Data',
		tags: ['format', 'validate', 'minify']
	},
	{
		slug: 'json-string-escape',
		label: 'JSON String Escaper',
		description: 'Unescape a JSON-encoded string into valid JSON, or escape JSON back into a quoted string.',
		icon: FileJson,
		category: 'Code & Data',
		tags: ['escape', 'unescape']
	},
	{
		slug: 'json-yaml',
		label: 'JSON YAML Converter',
		description: 'Convert JSON to YAML and YAML to JSON, with anchors and multiple documents.',
		icon: FileCog,
		category: 'Code & Data',
		tags: ['json', 'yaml', 'convert']
	},
	{
		slug: 'timestamp-converter',
		label: 'Timestamp Converter',
		description: 'Convert Unix timestamps to dates and dates to Unix time, in any time zone.',
		icon: Clock,
		category: 'Code & Data',
		tags: ['unix', 'epoch', 'date']
	},
	{
		slug: 'cron-parser',
		label: 'Cron Parser',
		description: 'Explain a cron expression in plain English, or build one from a date and time.',
		icon: CalendarClock,
		category: 'Code & Data',
		tags: ['cron', 'schedule']
	},
	{
		slug: 'html-viewer',
		label: 'HTML Viewer',
		description: 'Write or paste HTML and see a live preview, or build a page from scratch.',
		icon: CodeXml,
		category: 'Code & Data',
		tags: ['html', 'preview']
	},
	{
		slug: 'md-viewer',
		label: 'Markdown Viewer',
		description:
			'Write or paste Markdown and see it rendered live.',
		icon: FileText,
		category: 'Code & Data',
		tags: ['markdown', 'preview']
	},
	{
		slug: 'md-slide-viewer',
		label: 'MD Slide Viewer',
		description:
			'Write Markdown slides, present them as a live slideshow.',
		icon: Presentation,
		category: 'Code & Data',
		tags: ['markdown', 'slides']
	},
	{
		slug: 'rich-text-editor',
		label: 'Rich Text Editor',
		description: 'Format text visually with a WYSIWYG editor and copy the generated HTML.',
		icon: PenLine,
		category: 'Code & Data',
		tags: ['wysiwyg', 'html']
	},
	{
		slug: 'aes-encryption',
		label: 'AES Encryption',
		description: 'Encrypt and decrypt text with AES.',
		icon: Lock,
		category: 'Encoding & Security',
		tags: ['encrypt', 'decrypt']
	},
	{
		slug: 'base64',
		label: 'Base64 Encoder',
		description: 'Encode text to Base64 or decode Base64 back to text.',
		icon: Binary,
		category: 'Encoding & Security',
		tags: ['encode', 'decode']
	},
	{
		slug: 'base64-image',
		label: 'Base64 Image Encoder',
		description: 'Convert an image to a Base64 data URI, or decode Base64 back into an image.',
		icon: Image,
		category: 'Encoding & Security',
		tags: ['image', 'data-uri']
	},
	{
		slug: 'jwt-decoder',
		label: 'JWT Decoder',
		description: 'Decode a JWT, inspect its claims, and verify its signature.',
		icon: KeyRound,
		category: 'Encoding & Security',
		tags: ['jwt', 'decode', 'verify']
	},
	{
		slug: 'hash-generator',
		label: 'Hash Generator',
		description: 'Generate MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes from text.',
		icon: Hash,
		category: 'Encoding & Security',
		tags: ['md5', 'sha']
	},
	{
		slug: 'url-encoder',
		label: 'URL Encoder & Parser',
		description: 'Encode or decode URL text, or split a URL into parts and edit its query.',
		icon: Link,
		category: 'Encoding & Security',
		tags: ['url', 'encode', 'query']
	},
	{
		slug: 'uuid-generator',
		label: 'UUID Generator',
		description: 'Generate UUID v4, UUID v7, ULID, and Nano ID, and read the time inside an id.',
		icon: IdCard,
		category: 'Encoding & Security',
		tags: ['uuid', 'ulid', 'nanoid']
	},
	{
		slug: 'password-generator',
		label: 'Password & Secret Generator',
		shortLabel: 'Password Generator',
		description: 'Generate random passwords, passphrases, and secrets for API keys and tokens.',
		icon: Vault,
		category: 'Encoding & Security',
		tags: ['password', 'passphrase', 'secret']
	},
	{
		slug: 'certificate-decoder',
		label: 'Certificate Decoder',
		description: 'Read the validity, domains, issuer, and fingerprints of an X.509 certificate.',
		icon: FileBadge,
		category: 'Encoding & Security',
		tags: ['x509', 'pem', 'tls']
	},
	{
		slug: 'totp-generator',
		label: 'TOTP Generator',
		description: 'Generate time-based 2FA codes from a secret or otpauth link to test a login.',
		icon: Timer,
		category: 'Encoding & Security',
		tags: ['totp', '2fa', 'otp']
	},
	{
		slug: 'bcrypt',
		label: 'Bcrypt Hash & Verify',
		description: 'Hash a password with bcrypt, or check whether a password matches a hash.',
		icon: LockKeyhole,
		category: 'Encoding & Security',
		tags: ['bcrypt', 'hash', 'password']
	},
	{
		slug: 'color-converter',
		label: 'Color Converter',
		description: 'Convert colors between HEX, RGB, and HSL, with a live preview and contrast ratio.',
		icon: Palette,
		category: 'Design',
		tags: ['hex', 'rgb', 'hsl']
	},
	{
		slug: 'color-palette',
		label: 'Color Palette Generator',
		shortLabel: 'Color Palette',
		description: 'Build color harmonies and a 50-950 shade scale from one color, as CSS variables.',
		icon: SwatchBook,
		category: 'Design',
		tags: ['palette', 'shades', 'css']
	},
	{
		slug: 'image-compressor',
		label: 'Image Compressor',
		description: 'Compress, resize, and convert images to JPEG, WebP, or PNG without uploading.',
		icon: ImageDown,
		category: 'Design',
		tags: ['image', 'resize', 'webp']
	},
	{
		slug: 'favicon-generator',
		label: 'Favicon Generator',
		description: 'Make favicon.ico, PNG icons, and the HTML tags from an image, letter, or emoji.',
		icon: AppWindow,
		category: 'Design',
		tags: ['favicon', 'ico', 'icon']
	},
	{
		slug: 'aspect-ratio',
		label: 'Aspect Ratio Calculator',
		shortLabel: 'Aspect Ratio',
		description: 'Find the aspect ratio of a size and scale it to a new width or height.',
		icon: Proportions,
		category: 'Design',
		tags: ['ratio', 'resolution', 'resize']
	},
	{
		slug: 'countdown-timer',
		label: 'Countdown Timer',
		description: 'Full-screen countdown with YouTube music and animations.',
		icon: Timer,
		category: 'Random',
		tags: ['timer', 'countdown', 'music', 'presentation']
	},
	{
		slug: 'random-picker',
		label: 'Random Picker',
		description: 'Pick a random winner from a list, with a spinning reveal and pick history.',
		icon: Dices,
		category: 'Random',
		tags: ['random', 'winner']
	},
	{
		slug: 'dice-coin',
		label: 'Dice & Coin',
		description: 'Roll dice from d4 to d100 or flip coins, with totals and history.',
		icon: Dice5,
		category: 'Random',
		tags: ['dice', 'coin', 'random']
	}
];

/** Groups tools by category, in alphabetical order within each group. */
export function groupToolsByCategory(tools: Tool[]): { category: ToolCategory; tools: Tool[] }[] {
	return TOOL_CATEGORIES.map((category) => ({
		category,
		tools: tools
			.filter((tool) => tool.category === category)
			.sort((a, b) => a.label.localeCompare(b.label, 'en'))
	})).filter((group) => group.tools.length > 0);
}
