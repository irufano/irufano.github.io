export type FaviconSource = 'text' | 'image';
export type FaviconShape = 'square' | 'rounded' | 'circle';

export const faviconGeneratorState = $state({
	source: 'text' as FaviconSource,
	text: 'A',
	file: null as File | null,
	background: '#3b82f6',
	foreground: '#ffffff',
	transparent: false,
	shape: 'rounded' as FaviconShape
});
