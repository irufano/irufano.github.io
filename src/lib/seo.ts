export const SITE_URL = 'https://irufano.is-a.dev';
export const SITE_NAME = 'irufano';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const DEFAULT_OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const DEFAULT_OG_IMAGE_ALT = "irufano - The Developer's Second Brain";

export function absoluteUrl(path: string): string {
	return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
