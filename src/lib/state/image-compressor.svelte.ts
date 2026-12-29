export const IMAGE_COMPRESSOR_FORMATS = [
	{ value: 'image/webp', label: 'WebP', ext: 'webp' },
	{ value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
	{ value: 'image/png', label: 'PNG', ext: 'png' }
];

export const imageCompressorState = $state({
	file: null as File | null,
	type: 'image/webp',
	quality: 80,
	/** Longest side in pixels; 0 keeps the original size. */
	maxSide: 0
});
