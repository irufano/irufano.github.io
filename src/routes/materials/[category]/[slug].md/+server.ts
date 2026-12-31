import { error } from '@sveltejs/kit';
import { getMarkdownParams, getMaterialMarkdown } from '#lib/server/materials.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => getMarkdownParams();

export const GET: RequestHandler = ({ params }) => {
	const markdown = getMaterialMarkdown(params.category, params.slug);
	if (markdown === undefined) error(404, 'Material not found');
	return new Response(markdown, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
};
