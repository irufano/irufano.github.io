export type UrlCodecOptions = {
	/** `component` escapes everything; `url` keeps the characters that give a URL its structure. */
	scope: 'component' | 'url';
	plusForSpace: boolean;
};

export type UrlCodecResult = { ok: true; value: string } | { ok: false; error: string };

export function encodeUrl(text: string, { scope, plusForSpace }: UrlCodecOptions): string {
	const encoded = (scope === 'url' ? encodeURI : encodeURIComponent)(text.toWellFormed());
	return plusForSpace ? encoded.replace(/%20/g, '+') : encoded;
}

export function decodeUrl(text: string, { scope, plusForSpace }: UrlCodecOptions): UrlCodecResult {
	try {
		const spaced = plusForSpace ? text.replace(/\+/g, ' ') : text;
		return { ok: true, value: (scope === 'url' ? decodeURI : decodeURIComponent)(spaced) };
	} catch {
		const bad = text.match(/%(?![0-9a-f]{2}).{0,2}/i);
		return {
			ok: false,
			error: bad
				? `"${bad[0]}" is not a valid escape - a literal % must be written as %25.`
				: 'The escaped bytes are not valid UTF-8 text.'
		};
	}
}

/** Decodes for display: text that does not decode is shown as it is. */
export function decodeLoose(text: string, plusForSpace = false): string {
	const result = decodeUrl(text, { scope: 'component', plusForSpace });
	return result.ok ? result.value : text;
}

export type QueryParam = { key: string; value: string };

function splitUrl(url: string) {
	const [, base, query, hash] = url.match(/^([^?#]*)(?:\?([^#]*))?(#[\s\S]*)?$/)!;
	return { base, segments: (query ?? '').split('&').filter(Boolean), hash: hash ?? '' };
}

export function readParams(url: string): QueryParam[] {
	return splitUrl(url).segments.map((segment) => {
		const [, key, value] = segment.match(/^([^=]*)=?([\s\S]*)$/)!;
		return { key: decodeLoose(key, true), value: decodeLoose(value, true) };
	});
}

/** Replaces, removes (null) or, past the end, adds one parameter; the rest of the URL is untouched. */
export function writeParam(url: string, index: number, param: QueryParam | null): string {
	const { base, segments, hash } = splitUrl(url);
	const encode = (text: string) => encodeUrl(text, { scope: 'component', plusForSpace: false });
	const written = param ? [`${encode(param.key)}=${encode(param.value)}`] : [];
	segments.splice(index, 1, ...written);
	return base + (segments.length ? `?${segments.join('&')}` : '') + hash;
}

export type ParsedUrl =
	| { ok: true; parts: { label: string; value: string }[] }
	| { ok: false; error: string };

export function parseUrl(input: string): ParsedUrl {
	const text = input.trim();
	// Without a scheme, "localhost:3000" would be read as the scheme "localhost".
	const url = /^[\w.-]+:\d+(?:[/?#]|$)/.test(text) ? null : URL.parse(text);
	if (!url) {
		return { ok: false, error: 'This is not a full URL. It needs a scheme, such as https://.' };
	}
	const path = decodeLoose(url.pathname);
	return {
		ok: true,
		parts: [
			{ label: 'Scheme', value: url.protocol.slice(0, -1) },
			{ label: 'Username', value: decodeLoose(url.username) },
			{ label: 'Password', value: decodeLoose(url.password) },
			{ label: 'Host', value: url.hostname },
			{ label: 'Port', value: url.port },
			{ label: 'Path', value: url.pathname },
			{ label: 'Decoded path', value: path === url.pathname ? '' : path },
			{ label: 'Fragment', value: decodeLoose(url.hash.slice(1)) }
		].filter((part) => part.value)
	};
}
