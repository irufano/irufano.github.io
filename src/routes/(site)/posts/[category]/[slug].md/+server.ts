import { error } from '@sveltejs/kit';
import { getPostMarkdown, getPostParams } from '#lib/server/posts.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => getPostParams();

export const GET: RequestHandler = ({ params }) => {
	const markdown = getPostMarkdown(params.category, params.slug);
	if (markdown === undefined) error(404, 'Post not found');
	return new Response(markdown, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
};
