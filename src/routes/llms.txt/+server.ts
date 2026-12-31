import type { RequestHandler } from './$types';
import { getAllCategories, getAllPosts } from '#lib/server/posts.ts';
import { getAllMaterials } from '#lib/server/materials.ts';
import { absoluteUrl, SITE_NAME } from '#lib/seo.ts';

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

	const materials = getAllMaterials().flatMap((material) =>
		material.mdHref
			? [`- [${material.title}](${absoluteUrl(material.mdHref)}): ${material.description}`]
			: []
	);
	if (materials.length) sections.push(`## Materials\n\n${materials.join('\n')}`);

	const body = `# ${SITE_NAME}\n\n> Developer notes, docs and learning materials. Each link below is the raw Markdown of one post or material.\n\n${sections.join('\n\n')}\n`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
