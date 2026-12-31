/**
 * Materials are standalone HTML pages under `/materials/<Category>/<slug>/` at the repo root (the
 * same layout as posts), each with a `meta.json` beside its `index.html`. They are read from disk at
 * build time and published as-is, plus SEO tags and the floating toolbar. An optional `content.md` is the
 * same material written out for reading as text (by people or agents), published at `<slug>.md`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
	absoluteUrl,
	DEFAULT_OG_IMAGE,
	DEFAULT_OG_IMAGE_ALT,
	DEFAULT_OG_IMAGE_SIZE,
	SITE_NAME,
	SITE_URL
} from '#lib/seo.ts';
import { slugify } from '#lib/utils/slug.ts';
import layoutCss from '../../routes/layout.css?raw';
import type { CategorySummary } from './posts';

const ROOT = join(process.cwd(), 'materials');
const MARKDOWN = 'content.md';

export interface Material {
	slug: string;
	category: string;
	categorySlug: string;
	title: string;
	description: string;
	date: string;
	author: string;
	tags: string[];
	type: string;
	/** Root-relative (or absolute) URL of the cover image, when there is one. */
	image?: string;
	href: string;
	/** Root-relative URL of the Markdown version, when the material has one. */
	mdHref?: string;
}

/** A material with where its files are on disk. */
type Entry = Material & { dir: string; draft: boolean };

const subfolders = (path: string) =>
	readdirSync(path, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name);

function readEntry(category: string, folder: string): Entry {
	// a leading number ("001-caching") orders a series on disk and stays out of the URL
	const slug = folder.replace(/^\d+-/, '');
	const dir = join(ROOT, category, folder);
	const name = `materials/${category}/${folder}/meta.json`;
	const data = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'));
	for (const field of ['title', 'description', 'date']) {
		if (typeof data[field] !== 'string' || !data[field]) {
			throw new Error(`${name}: "${field}" is required`);
		}
	}
	if (!Array.isArray(data.tags)) throw new Error(`${name}: "tags" is required`);

	const categorySlug = slugify(category);
	const base = `/materials/${categorySlug}/${slug}`;
	const image: string | undefined = data.image;
	return {
		slug,
		category,
		categorySlug,
		title: data.title,
		description: data.description,
		date: data.date,
		author: data.author ?? 'irufano',
		tags: data.tags,
		type: data.type ?? 'slides',
		image: image && !/^(https?:\/\/|\/)/.test(image) ? `${base}/${image}` : image,
		href: `${base}/index.html`,
		mdHref: existsSync(join(dir, MARKDOWN)) ? `${base}.md` : undefined,
		dir,
		draft: data.draft === true
	};
}

/** Published entries, newest first. */
function getEntries(): Entry[] {
	const entries = subfolders(ROOT).flatMap((category) =>
		subfolders(join(ROOT, category)).map((folder) => readEntry(category, folder))
	);
	// two folders that differ only in their number would silently overwrite each other's pages
	const urls = entries.map((entry) => entry.href);
	const taken = urls.find((url, i) => urls.indexOf(url) !== i);
	if (taken) throw new Error(`materials: two folders publish ${taken}`);
	return entries
		.filter((entry) => !entry.draft)
		.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getAllMaterials(): Material[] {
	return getEntries().map(({ dir: _dir, draft: _draft, ...material }) => material);
}

export function getMaterialCategories(): CategorySummary[] {
	const map = new Map<string, CategorySummary>();
	for (const { category, categorySlug } of getEntries()) {
		const existing = map.get(categorySlug);
		if (existing) existing.count++;
		else map.set(categorySlug, { name: category, slug: categorySlug, count: 1 });
	}
	return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** All of a material's folder except `meta.json`, `content.md` and dotfiles. */
function filesOf({ dir }: Entry): string[] {
	return (readdirSync(dir, { recursive: true }) as string[])
		.map((file) => file.replaceAll('\\', '/'))
		.filter(
			(file) =>
				file !== 'meta.json' &&
				file !== MARKDOWN &&
				!file.split('/').some((part) => part.startsWith('.')) &&
				statSync(join(dir, file)).isFile()
		);
}

/** Every file to publish, as route params. */
export function getMaterialFiles(): { category: string; slug: string; file: string }[] {
	return getEntries().flatMap((entry) =>
		filesOf(entry).map((file) => ({ category: entry.categorySlug, slug: entry.slug, file }))
	);
}

const escape = (value: string) =>
	value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The address search engines should index: the folder, which GitHub Pages serves as `index.html`. */
export function canonicalUrl({ categorySlug, slug }: Pick<Material, 'categorySlug' | 'slug'>): string {
	return absoluteUrl(`/materials/${categorySlug}/${slug}/`);
}

/**
 * Adds the head tags `Seo.svelte` gives app pages, built from `meta.json`. A tag the HTML
 * already declares is left alone.
 */
function withSeoTags(html: string, material: Material): string {
	const url = canonicalUrl(material);
	const image = !material.image
		? DEFAULT_OG_IMAGE
		: material.image.startsWith('/')
			? absoluteUrl(material.image)
			: material.image;
	const imageAlt = material.image ? material.title : DEFAULT_OG_IMAGE_ALT;

	const meta: [attribute: 'name' | 'property', key: string, content: string][] = [
		['name', 'description', material.description],
		['name', 'author', material.author],
		['property', 'og:site_name', SITE_NAME],
		['property', 'og:type', 'article'],
		['property', 'og:url', url],
		['property', 'og:title', material.title],
		['property', 'og:description', material.description],
		['property', 'og:image', image],
		['property', 'og:image:alt', imageAlt],
		...(material.image
			? []
			: ([
					['property', 'og:image:width', String(DEFAULT_OG_IMAGE_SIZE.width)],
					['property', 'og:image:height', String(DEFAULT_OG_IMAGE_SIZE.height)]
				] satisfies typeof meta)),
		['property', 'article:published_time', material.date],
		['property', 'article:author', material.author],
		['property', 'article:section', material.category],
		['name', 'twitter:card', 'summary_large_image'],
		['name', 'twitter:title', material.title],
		['name', 'twitter:description', material.description],
		['name', 'twitter:image', image],
		['name', 'twitter:image:alt', imageAlt]
	];

	const declared = (attribute: string, key: string) =>
		new RegExp(`<meta[^>]+${attribute}=["']${key}["']`, 'i').test(html);

	const tags = meta
		.filter(([attribute, key]) => !declared(attribute, key))
		.map(([attribute, key, content]) => `<meta ${attribute}="${key}" content="${escape(content)}">`);
	if (!declared('property', 'article:tag')) {
		tags.push(...material.tags.map((tag) => `<meta property="article:tag" content="${escape(tag)}">`));
	}
	if (material.mdHref) {
		tags.push(`<link rel="alternate" type="text/markdown" href="${absoluteUrl(material.mdHref)}">`);
	}
	if (!/<link[^>]+rel=["']canonical["']/i.test(html)) {
		tags.push(`<link rel="canonical" href="${url}">`);
	}
	if (!html.includes('application/ld+json')) {
		const jsonLd = {
			'@context': 'https://schema.org',
			'@type': 'LearningResource',
			name: material.title,
			headline: material.title,
			description: material.description,
			datePublished: material.date,
			author: { '@type': 'Person', name: material.author },
			about: material.category,
			keywords: material.tags.join(', '),
			learningResourceType: material.type,
			image,
			url
		};
		tags.push(
			`<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
		);
	}
	return html.replace('</head>', () => `${tags.join('\n')}\n</head>`);
}

/** The site's theme palettes, read from `layout.css`, for the floating toolbar to follow. */
const THEME_PALETTES = JSON.stringify(
	Object.fromEntries(
		Array.from(
			layoutCss.matchAll(/:root\[data-theme=["']([\w-]+)["']\]\s*\{([^}]*)\}/g),
			([, id, block]) => [
				id,
				Object.fromEntries(
					Array.from(block.matchAll(/--color-([\w-]+):\s*([^;]+);/g), (m) => [m[1], m[2].trim()])
				)
			]
		)
	)
);

export function readMaterialFile(
	categorySlug: string,
	slug: string,
	file: string
): Uint8Array<ArrayBuffer> | string | undefined {
	const entry = getEntries().find((e) => e.categorySlug === categorySlug && e.slug === slug);
	// only enumerated files are readable, so a crafted path can't escape the folder
	if (!entry || !filesOf(entry).includes(file)) return undefined;
	const path = join(entry.dir, file);
	if (file !== 'index.html') return new Uint8Array(readFileSync(path));
	return withSeoTags(readFileSync(path, 'utf8'), entry).replace(
		'</body>',
		() =>
			`<script src="/material-toolbar.js" data-themes="${escape(THEME_PALETTES)}" data-md="${entry.mdHref ?? ''}" defer></script>\n</body>`
	);
}

export function getMarkdownParams(): { category: string; slug: string }[] {
	return getEntries()
		.filter((entry) => entry.mdHref)
		.map((entry) => ({ category: entry.categorySlug, slug: entry.slug }));
}

/** `content.md` with frontmatter from `meta.json` and absolute links, like a post's Markdown. */
export function getMaterialMarkdown(categorySlug: string, slug: string): string | undefined {
	const entry = getEntries().find((e) => e.categorySlug === categorySlug && e.slug === slug);
	if (!entry?.mdHref) return undefined;
	// JSON strings and arrays are valid YAML, so no value needs hand-quoting
	const frontmatter = {
		url: canonicalUrl(entry),
		title: entry.title,
		description: entry.description,
		category: entry.category,
		date: entry.date,
		author: entry.author,
		tags: entry.tags
	};
	const head = Object.entries(frontmatter)
		.map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
		.join('\n');
	const body = readFileSync(join(entry.dir, MARKDOWN), 'utf8').replace(
		/(\]\()\/(?!\/)/g,
		`$1${SITE_URL}/`
	);
	return `---\n${head}\n---\n\n${body}`;
}
