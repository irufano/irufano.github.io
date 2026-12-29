/** Packs square PNG images (at most 256px) into one .ico file. */
export function pngsToIco(images: { size: number; png: Uint8Array<ArrayBuffer> }[]): Blob {
	const headerSize = 6 + 16 * images.length;
	const header = new DataView(new ArrayBuffer(headerSize));
	header.setUint16(2, 1, true);
	header.setUint16(4, images.length, true);

	let offset = headerSize;
	images.forEach(({ size, png }, i) => {
		const entry = 6 + 16 * i;
		// A size byte of 0 means 256.
		header.setUint8(entry, size % 256);
		header.setUint8(entry + 1, size % 256);
		header.setUint16(entry + 4, 1, true);
		header.setUint16(entry + 6, 32, true);
		header.setUint32(entry + 8, png.length, true);
		header.setUint32(entry + 12, offset, true);
		offset += png.length;
	});

	return new Blob([header.buffer, ...images.map((image) => image.png)], { type: 'image/x-icon' });
}
