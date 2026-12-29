<script lang="ts">
	import BombScene from './BombScene.svelte';
	import FishingScene from './FishingScene.svelte';
	import RocketScene from './RocketScene.svelte';
	import { DURATION, type Cast, type SceneMode } from './scene';

	let {
		mode,
		cast,
		playing,
		ondone
	}: { mode: SceneMode; cast: Cast; playing: boolean; ondone: () => void } = $props();

	const SCENES = { rocket: RocketScene, bomb: BombScene, fishing: FishingScene };
	const Scene = $derived(SCENES[mode]);

	// Progress of the current run; every scene is a pure function of it.
	let t = $state(0);

	$effect(() => {
		if (!playing) return;
		const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DURATION[mode];
		let start: number | undefined;
		let frame = requestAnimationFrame(function step(now) {
			start ??= now;
			t = duration ? Math.min(1, (now - start) / duration) : 1;
			if (t < 1) frame = requestAnimationFrame(step);
			else ondone();
		});
		return () => cancelAnimationFrame(frame);
	});

	// A new cast that is not running yet is shown at its starting line.
	let shown: Cast | undefined;
	$effect.pre(() => {
		if (cast !== shown) {
			shown = cast;
			t = 0;
		}
	});
</script>

<svg viewBox="0 0 640 360" class="stage block w-full" aria-hidden="true">
	<!-- Clips to the frame when the stage is wider or taller than the scene. -->
	<svg width="640" height="360">
		<Scene {cast} {t} />
	</svg>
</svg>
{#if cast.others > 0}
	<p class="border-t border-border px-3 py-1.5 font-mono text-xs text-fg-muted">
		+{cast.others} more in the draw, all with the same chance of being picked.
	</p>
{/if}

<style>
	.stage :global(text) {
		font: 700 11px var(--font-mono);
		text-anchor: middle;
	}
	.stage :global(text.big) {
		font-size: 18px;
	}
	.stage :global(text.huge) {
		font-size: 64px;
	}
</style>
