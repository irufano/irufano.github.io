import type { UrlCodecOptions } from '#lib/utils/url.ts';

export type UrlMode = 'encode' | 'decode' | 'parse';

export const URL_EXAMPLES: Record<UrlMode, string> = {
	encode: 'café & crème = 100% délicieux?',
	decode: 'caf%C3%A9%20%26%20cr%C3%A8me%20%3D%20100%25%20d%C3%A9licieux%3F',
	parse:
		'https://shop.example.com:8443/caf%C3%A9/search?q=iced+latte&size=large&redirect=https%3A%2F%2Fexample.com%2F%3Fa%3D1#results'
};

export const urlEncoderState = $state({
	mode: 'encode' as UrlMode,
	/** One input per mode, so switching to the parser keeps the text being encoded. */
	inputs: { encode: '', decode: '', parse: '' } as Record<UrlMode, string>,
	options: { scope: 'component', plusForSpace: false } as UrlCodecOptions
});
