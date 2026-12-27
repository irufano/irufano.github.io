<script lang="ts">
	import Hand from 'lucide-svelte/icons/hand';
	import ZoomIn from 'lucide-svelte/icons/zoom-in';
	import ZoomOut from 'lucide-svelte/icons/zoom-out';
	import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
	import Maximize2 from 'lucide-svelte/icons/maximize-2';
	import X from 'lucide-svelte/icons/x';
	import { INITIAL, panBy, ZOOM_STEP, zoomAt, type Transform } from '$lib/client/pan-zoom';
	import Self from './DiagramViewer.svelte';

	let {
		svg,
		onclose
	}: {
		svg: string;
		/** set on the fullscreen copy, where a plain wheel zooms instead of scrolling the page */
		onclose?: () => void;
	} = $props();

	let t = $state<Transform>({ ...INITIAL });
	let panEnabled = $state(true);
	let dragging = $state(false);
	let viewport = $state<HTMLDivElement>();
	let dialog = $state<HTMLDialogElement>();
	let fullscreenSvg = $state('');

	const pointers = new Map<number, { x: number; y: number }>();
	let pinchDistance = 0;

	function zoomFromCenter(factor: number) {
		const r = viewport?.getBoundingClientRect();
		t = zoomAt(t, factor, (r?.width ?? 0) / 2, (r?.height ?? 0) / 2);
	}
	const reset = () => (t = { ...INITIAL });

	// non-passive so Ctrl/Cmd+wheel zooms the diagram without also zooming the browser page
	$effect(() => {
		const el = viewport;
		if (!el) return;
		const onWheel = (e: WheelEvent) => {
			if (!onclose && !e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			const r = el.getBoundingClientRect();
			const amount = Math.min(1, Math.abs(e.deltaY) / 100);
			const factor = ZOOM_STEP ** (e.deltaY < 0 ? amount : -amount);
			t = zoomAt(t, factor, e.clientX - r.left, e.clientY - r.top);
		};
		el.addEventListener('wheel', onWheel, { passive: false });
		return () => el.removeEventListener('wheel', onWheel);
	});

	const distance = () => {
		const [a, b] = [...pointers.values()];
		return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
	};

	function down(e: PointerEvent) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		viewport?.setPointerCapture(e.pointerId);
		pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (pointers.size === 2) pinchDistance = distance();
		dragging = panEnabled && pointers.size === 1;
	}
	function move(e: PointerEvent) {
		const last = pointers.get(e.pointerId);
		if (!last) return;
		const next = { x: e.clientX, y: e.clientY };
		pointers.set(e.pointerId, next);
		if (pointers.size === 2) {
			const d = distance();
			if (pinchDistance > 0 && viewport) {
				const [a, b] = [...pointers.values()];
				const r = viewport.getBoundingClientRect();
				t = zoomAt(t, d / pinchDistance, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
			}
			pinchDistance = d;
		} else if (dragging) {
			t = panBy(t, next.x - last.x, next.y - last.y);
		}
	}
	function up(e: PointerEvent) {
		pointers.delete(e.pointerId);
		pinchDistance = 0;
		dragging = false;
	}

	function key(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const step = 40;
		const handled = {
			ArrowLeft: () => (t = panBy(t, step, 0)),
			ArrowRight: () => (t = panBy(t, -step, 0)),
			ArrowUp: () => (t = panBy(t, 0, step)),
			ArrowDown: () => (t = panBy(t, 0, -step)),
			'+': () => zoomFromCenter(ZOOM_STEP),
			'=': () => zoomFromCenter(ZOOM_STEP),
			'-': () => zoomFromCenter(1 / ZOOM_STEP),
			'0': reset
		}[e.key];
		if (!handled) return;
		e.preventDefault();
		// keep arrows from also turning the page in the slide viewer
		e.stopPropagation();
		handled();
	}

	function openFullscreen() {
		// the copy needs its own ids so markers and Mermaid's scoped CSS don't collide with the inline one
		const id = /<svg[^>]*?\sid="([^"]+)"/.exec(svg)?.[1];
		fullscreenSvg = id ? svg.replaceAll(id, `${id}-fs`) : svg;
		dialog?.showModal();
	}
</script>

{#snippet button(label: string, Icon: typeof Hand, onclick: () => void, pressed?: boolean)}
	<button
		type="button"
		aria-label={label}
		title={label}
		aria-pressed={pressed}
		{onclick}
		class="cursor-pointer p-1.5 transition hover:text-fg {pressed
			? 'bg-accent/15 text-accent'
			: 'text-fg-muted'}"
	>
		<Icon class="h-4 w-4" aria-hidden="true" />
	</button>
{/snippet}

<div class="flex min-h-0 flex-1 flex-col gap-2">
	<div class="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Diagram controls">
		{@render button('Pan diagram', Hand, () => (panEnabled = !panEnabled), panEnabled)}
		{@render button('Zoom in', ZoomIn, () => zoomFromCenter(ZOOM_STEP))}
		{@render button('Zoom out', ZoomOut, () => zoomFromCenter(1 / ZOOM_STEP))}
		{@render button('Reset view', RotateCcw, reset)}
		<span class="px-1 text-xs tabular-nums text-fg-muted" aria-live="polite">
			{Math.round(t.scale * 100)}%
		</span>
		<span class="flex-1"></span>
		{#if onclose}
			{@render button('Close full screen', X, onclose)}
		{:else}
			{@render button('Full screen', Maximize2, openFullscreen)}
		{/if}
	</div>

	<!-- focusable so the diagram is operable from the keyboard (arrows pan, +/- zoom, 0 resets) -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		bind:this={viewport}
		role="group"
		tabindex="0"
		aria-label="Diagram. Arrow keys to pan, plus and minus to zoom, 0 to reset"
		class="relative min-h-0 select-none overflow-hidden border border-border bg-bg-alt {onclose
			? 'flex-1'
			: ''} {panEnabled ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''}"
		style:touch-action="pan-y"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
		onkeydown={key}
	>
		<div
			class="diagram-canvas w-full p-3 will-change-transform"
			style:transform="translate({t.x}px, {t.y}px) scale({t.scale})"
			style:transform-origin="0 0"
		>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html svg}
		</div>
	</div>
</div>

{#if !onclose}
	<!-- Escape closes natively; a click whose target is the dialog itself is a backdrop click -->
	<dialog
		bind:this={dialog}
		aria-label="Full-screen diagram"
		class="m-auto h-[94dvh] w-[96vw] max-w-none border border-border bg-bg p-0 text-fg backdrop:bg-black/60"
		onclose={() => (fullscreenSvg = '')}
		onclick={(e) => {
			if (e.target === dialog) dialog?.close();
		}}
		onkeydown={(e) => e.stopPropagation()}
	>
		{#if fullscreenSvg}
			<div class="flex h-full flex-col p-3">
				<Self svg={fullscreenSvg} onclose={() => dialog?.close()} />
			</div>
		{/if}
	</dialog>
{/if}
