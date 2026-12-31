import matter from 'gray-matter';
import { slugify } from '#lib/utils/slug.ts';
import { renderMarkdown, type TocItem } from '#lib/markdown/index.ts';
import { absoluteUrl, SITE_URL } from '#lib/seo.ts';

export interface PostFrontmatter {
	title: string;
	date: string;
	description: string;
	author: string;
	tags: string[];
	image?: string;
}

export interface PostSummary extends PostFrontmatter {
	slug: string;
	category: string;
	categorySlug: string;
	readingTime: number;
	/** Absolute URL of the link-preview image, when the post has a usable one. */
	ogImage?: string;
}

export interface PostDetail extends PostSummary {
	html: string;
	toc: TocItem[];
}

export interface CategorySummary {
	name: string;
	slug: string;
	count: number;
}

export interface TagSummary {
	name: string;
	slug: string;
	count: number;
}

interface PostEntry {
	category: string;
	categorySlug: string;
	slug: string;
	frontmatter: PostFrontmatter;
	content: string;
	raw: string;
	readingTime: number;
	ogImage?: string;
}

const rawModules = import.meta.glob('/posts/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

function estimateReadingMinutes(text: string): number {
	const words = text.trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

// Link-preview crawlers need a fetchable raster file: no data: URIs, no SVG.
function findOgImage(image: unknown, content: string): string | undefined {
	const prose = content.replace(/^```[\s\S]*?^```/gm, '');
	const inline = prose.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)|<img[^>]*?\ssrc=["']([^"']+)/g);
	const url = [image, ...Array.from(inline, (m) => m[1] ?? m[2])].find(
		(src): src is string =>
			typeof src === 'string' && /^(https?:\/\/|\/).+\.(png|jpe?g|gif|webp)(\?.*)?$/i.test(src)
	);
	return url?.startsWith('/') ? absoluteUrl(url) : url;
}

/** Frontmatter descriptions are shown as plain text, so drop inline Markdown marks. */
function toPlainText(text: string): string {
	return text.replace(/\*\*|`/g, '').trim();
}

const entries: PostEntry[] = Object.entries(rawModules).map(([path, raw]) => {
	// path looks like /posts/<Category>/<post-dir>/<file>.md
	const parts = path.split('/').filter(Boolean);
	const category = parts[1];
	const dir = parts[2];
	const { data, content } = matter(raw);

	return {
		category,
		categorySlug: slugify(category),
		slug: dir,
		frontmatter: {
			title: data.title ?? dir,
			date: data.date ?? '',
			description: toPlainText(data.description ?? ''),
			author: data.author ?? '',
			tags: Array.isArray(data.tags) ? data.tags : [],
			image: data.image
		},
		content,
		raw,
		readingTime: estimateReadingMinutes(content),
		ogImage: findOgImage(data.image, content)
	};
});

function toSummary(entry: PostEntry): PostSummary {
	return {
		...entry.frontmatter,
		slug: entry.slug,
		category: entry.category,
		categorySlug: entry.categorySlug,
		readingTime: entry.readingTime,
		ogImage: entry.ogImage
	};
}

export function getAllPosts(): PostSummary[] {
	return entries.map(toSummary).sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getAllCategories(): CategorySummary[] {
	const map = new Map<string, CategorySummary>();
	for (const entry of entries) {
		const existing = map.get(entry.categorySlug);
		if (existing) {
			existing.count++;
		} else {
			map.set(entry.categorySlug, { name: entry.category, slug: entry.categorySlug, count: 1 });
		}
	}
	return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getPostParams(): { category: string; slug: string }[] {
	return entries.map((e) => ({ category: e.categorySlug, slug: e.slug }));
}

export function getAllTags(): TagSummary[] {
	const map = new Map<string, TagSummary>();
	for (const entry of entries) {
		for (const tag of entry.frontmatter.tags) {
			const slug = slugify(tag);
			const existing = map.get(slug);
			if (existing) {
				existing.count++;
			} else {
				map.set(slug, { name: tag, slug, count: 1 });
			}
		}
	}
	return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getTagParams(): { tag: string }[] {
	return getAllTags().map((tag) => ({ tag: tag.slug }));
}

export function getTagBySlug(tagSlug: string): TagSummary | undefined {
	return getAllTags().find((tag) => tag.slug === tagSlug);
}

export function getPostsByTag(tagSlug: string): PostSummary[] {
	return getAllPosts().filter((post) =>
		post.tags.some((tag) => slugify(tag) === tagSlug)
	);
}

export function getPostRawContent(categorySlug: string, slug: string): string | undefined {
	return entries.find((e) => e.categorySlug === categorySlug && e.slug === slug)?.content;
}

/** The post file as authored, made usable off-site: source `url` in the frontmatter, absolute links. */
export function getPostMarkdown(categorySlug: string, slug: string): string | undefined {
	const entry = entries.find((e) => e.categorySlug === categorySlug && e.slug === slug);
	if (!entry) return undefined;
	const url = absoluteUrl(`/posts/${categorySlug}/${slug}`);
	return entry.raw
		.replace(/^---\r?\n/, `---\nurl: ${url}\n`)
		.replace(/(\]\(|src=")\/(?!\/)/g, `$1${SITE_URL}/`);
}

export async function getPostBySlug(
	categorySlug: string,
	slug: string
): Promise<PostDetail | undefined> {
	const entry = entries.find((e) => e.categorySlug === categorySlug && e.slug === slug);
	if (!entry) return undefined;
	const { html, toc } = await renderMarkdown(entry.content);
	return { ...toSummary(entry), html, toc };
}
