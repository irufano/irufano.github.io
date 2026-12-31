<!-- The highlight card on the countdown, showing its items in turn. -->
<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { Highlight } from '#lib/state/countdown-timer.svelte.ts';

	let {
		title,
		items,
		seconds
	}: { title: string; items: Highlight[]; seconds: number } = $props();

	let index = $state(0);
	// the previous/next overlay covers the card that is showing, not the whole cell
	let heights = $state<number[]>([]);
	const cardHeight = $derived(heights[index] ?? 0);
	const item = $derived(items[index]);

	// a step by hand starts that item's full time over, as this effect reruns
	function step(by: number) {
		index = (index + by + items.length) % items.length;
	}

	$effect(() => {
		if (items.length < 2) return;
		const timer = setTimeout(
			() => (index = (index + 1) % items.length),
			(item.duration ?? seconds) * 1000
		);
		return () => clearTimeout(timer);
	});
</script>

<!-- copied, unseen, above the previous/next buttons so they line up with the card -->
{#snippet heading()}
	{#if title.trim()}
		<p class="mb-2 line-clamp-2 text-left font-mono text-sm uppercase tracking-wide break-words text-fg-muted sm:text-base">
			{title}
		</p>
	{/if}
{/snippet}

<!-- one grid cell, so the outgoing and incoming cards cross-fade in place -->
<div class="grid w-80 max-w-full grid-cols-1 sm:w-[clamp(18rem,26vw,28rem)] sm:max-w-none">
	{#each items as entry, i (i)}
		<div
			aria-hidden={i !== index}
			style="align-self: var(--align, end)"
			class={`transition-[opacity,visibility] duration-400 [grid-area:1/1] ${i === index ? '' : 'invisible opacity-0'}`}
		>
			{@render heading()}
			<div data-highlight-card bind:offsetHeight={heights[i]} class="relative border border-border bg-bg-alt text-left">
				{#if entry.imageUrl}
					<!-- its room is taken before it loads; an image that never does gives it back -->
					<div class="aspect-[1.91/1] max-h-[12vh] w-full sm:max-h-[28vh]">
						<img
							src={entry.imageUrl}
							alt=""
							onerror={(e) => ((e.currentTarget as HTMLImageElement).parentElement!.hidden = true)}
							class="h-full w-full object-cover"
						/>
					</div>
				{/if}
				<div class="p-4 break-words">
					<p class="line-clamp-3 font-mono text-base font-bold text-fg sm:text-xl">{entry.title}</p>
					{#if entry.description}
						<p class="mt-2 line-clamp-7 text-sm text-fg-muted sm:text-base">{entry.description}</p>
					{/if}
				</div>
				<!-- how long until the next item -->
				{#if items.length > 1}
					<div aria-hidden="true" class="h-1 bg-border">
						{#if i === index}
							<div class="progress h-full bg-accent" style={`animation-duration:${entry.duration ?? seconds}s`}></div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/each}

	<!-- previous and next, over the card's sides: seen only on hover or keyboard focus -->
	{#if items.length > 1}
		<div class="pointer-events-none z-10 [grid-area:1/1]" style="align-self: var(--align, end)">
			<div class="invisible">{@render heading()}</div>
			<div class="flex justify-between" style={`height:${cardHeight}px`}>
			{#each [{ by: -1, label: 'Previous highlight', side: 'bg-linear-to-r justify-start', Icon: ChevronLeft }, { by: 1, label: 'Next highlight', side: 'bg-linear-to-l justify-end', Icon: ChevronRight }] as nav (nav.by)}
				<!-- preventDefault keeps a click from taking focus, so Space and Enter still skip the countdown -->
				<button
					data-highlight-nav
					aria-label={nav.label}
					onmousedown={(e) => e.preventDefault()}
					onclick={() => step(nav.by)}
					class={`pointer-events-auto flex w-1/3 cursor-pointer items-center from-black/70 to-transparent px-2 text-white opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100 ${nav.side}`}
				>
					<nav.Icon class="h-8 w-8" />
				</button>
			{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.progress {
		transform-origin: left;
		animation: highlight-progress linear forwards;
	}
	@keyframes highlight-progress {
		from {
			transform: scaleX(0);
		}
	}
</style>
