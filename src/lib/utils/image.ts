export function loadImage(file: File): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.onload = () => {
			URL.revokeObjectURL(url);
			resolve(image);
		};
		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error(`Couldn't read "${file.name}" as an image.`));
		};
		image.src = url;
	});
}

export function canvasToBlob(
	canvas: HTMLCanvasElement,
	type: string,
	quality?: number
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (!blob) reject(new Error('The image is too large for this browser to encode.'));
				// Browsers silently fall back to PNG for formats they can't write.
				else if (blob.type !== type) reject(new Error(`This browser can't write ${type} images.`));
				else resolve(blob);
			},
			type,
			quality
		);
	});
}

export function downloadBlob(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
