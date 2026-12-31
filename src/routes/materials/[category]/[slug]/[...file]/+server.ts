import { error } from '@sveltejs/kit';
import { extname } from 'node:path';
import type { EntryGenerator, RequestHandler } from './$types';
import { getMaterialFiles, readMaterialFile } from '#lib/server/materials.ts';

export const prerender = true;

// only the dev server sends these headers; in production GitHub Pages picks them by extension
const TYPES: Record<string, string> = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2',
	'.pdf': 'application/pdf'
};

export const entries: EntryGenerator = () => getMaterialFiles();

export const GET: RequestHandler = ({ params }) => {
	const body = readMaterialFile(params.category, params.slug, params.file);
	if (body === undefined) error(404, 'Material not found');
	return new Response(body, {
		headers: { 'Content-Type': TYPES[extname(params.file).toLowerCase()] ?? 'application/octet-stream' }
	});
};
