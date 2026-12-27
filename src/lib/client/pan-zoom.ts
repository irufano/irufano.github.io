export type Transform = { scale: number; x: number; y: number };

export const MIN_SCALE = 0.5;
export const MAX_SCALE = 4;
export const ZOOM_STEP = 1.3;
export const INITIAL: Transform = { scale: 1, x: 0, y: 0 };

export const clampScale = (scale: number): number => Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

/** Scales by `factor` (clamped to 0.5×–4×) keeping the point (cx, cy) of the viewport fixed on screen. */
export function zoomAt(t: Transform, factor: number, cx: number, cy: number): Transform {
	const scale = clampScale(t.scale * factor);
	const ratio = scale / t.scale;
	return { scale, x: cx - (cx - t.x) * ratio, y: cy - (cy - t.y) * ratio };
}

export const panBy = (t: Transform, dx: number, dy: number): Transform => ({
	...t,
	x: t.x + dx,
	y: t.y + dy
});
