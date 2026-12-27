import type { RequestHandler } from './$types';
import { getAllCategories, getAllPosts } from '$lib/server/posts';
import { absoluteUrl, SITE_NAME } from '$lib/seo';

export const prerender = true;

export const GET: RequestHandler = () => {
	const posts = getAllPosts();
	const sections = getAllCategories().map((category) => {
		const links = posts
			.filter((post) => post.categorySlug === category.slug)
			.map((post) => {
				const url = absoluteUrl(`/posts/${post.categorySlug}/${post.slug}.md`);
				return `- [${post.title}](${url}): ${post.description}`;
			});
		return `## ${category.name}\n\n${links.join('\n')}`;
	});

	const body = `# ${SITE_NAME}\n\n> Developer notes and docs. Each link below is the raw Markdown of one post.\n\n${sections.join('\n\n')}\n`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
