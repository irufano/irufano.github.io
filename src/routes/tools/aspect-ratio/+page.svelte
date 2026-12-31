<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Aspect Ratio Calculator - Tools - irufano';
	const description = 'Find the aspect ratio of a size and scale it to a new width or height.';

	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import { aspectRatioState as ratioState } from '#lib/state/aspect-ratio.svelte.ts';
	import { round2, simplifyRatio } from '#lib/utils/aspect-ratio.ts';

	const PRESETS = [
		[16, 9, 1920, 1080],
		[9, 16, 1080, 1920],
		[4, 3, 1600, 1200],
		[3, 2, 1500, 1000],
		[1, 1, 1080, 1080],
		[4, 5, 1080, 1350],
		[21, 9, 2520, 1080]
	];

	const valid = $derived((ratioState.width ?? 0) >= 0.01 && (ratioState.height ?? 0) >= 0.01);
	const ratio = $derived(valid ? simplifyRatio(ratioState.width!, ratioState.height!) : '');
	const decimal = $derived(valid ? (ratioState.width! / ratioState.height!).toFixed(4) : '');

	// The new width is the one kept when the original size changes.
	function scaleFromWidth() {
		ratioState.newHeight =
			valid && ratioState.newWidth !== null
				? round2((ratioState.newWidth * ratioState.height!) / ratioState.width!)
				: null;
	}

	function scaleFromHeight() {
		ratioState.newWidth =
			valid && ratioState.newHeight !== null
				? round2((ratioState.newHeight * ratioState.width!) / ratioState.height!)
				: null;
	}

	function apply(width: number, height: number) {
		ratioState.width = width;
		ratioState.height = height;
		scaleFromWidth();
	}

	const inputClass =
		'h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg focus:border-accent focus:outline-none';
	const labelClass = 'flex min-w-0 flex-col gap-2 font-mono text-xs tracking-wide text-fg-muted uppercase';
</script>

<Seo {title} {description} path="/tools/aspect-ratio" />

<section class="flex min-h-full w-full flex-col gap-6 px-4 py-10 sm:px-6">
	<h1 class="sr-only">Aspect Ratio Calculator</h1>

	<div class="flex flex-wrap gap-1">
		{#each PRESETS as [w, h, width, height] (`${w}:${h}`)}
			<ToolButton onclick={() => apply(width, height)}>{w}:{h}</ToolButton>
		{/each}
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		<div class="space-y-6">
			<fieldset class="grid grid-cols-2 gap-3">
				<legend class="mb-3 font-mono text-sm font-bold text-fg">Original size</legend>
				<label class={labelClass}>
					Width
					<input type="number" min="0" bind:value={ratioState.width} oninput={scaleFromWidth} class={inputClass} />
				</label>
				<label class={labelClass}>
					Height
					<input type="number" min="0" bind:value={ratioState.height} oninput={scaleFromWidth} class={inputClass} />
				</label>
			</fieldset>
			<ToolButton onclick={() => apply(ratioState.height!, ratioState.width!)} disabled={!valid}>
				<ArrowLeftRight class="h-3.5 w-3.5" />
				Swap width and height
			</ToolButton>

			<fieldset class="grid grid-cols-2 gap-3">
				<legend class="mb-3 font-mono text-sm font-bold text-fg">Scaled size</legend>
				<label class={labelClass}>
					New width
					<input type="number" min="0" bind:value={ratioState.newWidth} oninput={scaleFromWidth} class={inputClass} />
				</label>
				<label class={labelClass}>
					New height
					<input type="number" min="0" bind:value={ratioState.newHeight} oninput={scaleFromHeight} class={inputClass} />
				</label>
			</fieldset>
		</div>

		<div class="flex flex-col gap-3">
			<div class="flex items-center justify-between gap-2">
				<p class="font-mono text-xs text-fg-muted" role="status">
					<span class="tracking-wide uppercase">Ratio</span>
					{#if valid}
						&middot; <span class="font-bold text-accent">{ratio}</span> &middot; {decimal}
					{/if}
				</p>
				<CopyButton text={ratio} label="Copy ratio" />
			</div>
			<div class="flex h-80 items-center justify-center border border-border bg-bg-alt p-4 [container-type:size]">
				{#if valid}
					<div
						class="flex items-center justify-center border border-accent bg-accent/10 font-mono text-sm text-accent"
						style={`width: min(100cqw, 100cqh * ${ratioState.width! / ratioState.height!}); aspect-ratio: ${ratioState.width} / ${ratioState.height}`}
					>
						{ratio}
					</div>
				{:else}
					<p class="text-sm text-fg-muted">Enter a width and height above zero.</p>
				{/if}
			</div>
			<div class="flex items-center justify-between gap-2">
				<code class="font-mono text-xs break-all text-fg">
					{valid ? `aspect-ratio: ${ratioState.width} / ${ratioState.height};` : ''}
				</code>
				<CopyButton
					text={valid ? `aspect-ratio: ${ratioState.width} / ${ratioState.height};` : ''}
					label="Copy CSS"
				/>
			</div>
		</div>
	</div>
</section>
