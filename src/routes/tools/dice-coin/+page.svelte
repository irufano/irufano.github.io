<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Dice & Coin - Tools - irufano';
	const description = 'Roll dice from d4 to d100 or flip coins, with totals and history.';

	import Dice5 from '@lucide/svelte/icons/dice-5';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import Coin from '#lib/components/Coin.svelte';
	import Die from '#lib/components/Die.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import { diceCoinState as dice, type DiceCoinMode, type DiceCoinThrow } from '#lib/state/dice-coin.svelte.ts';
	import { randomInt } from '#lib/utils/random.ts';

	const SIDES = [4, 6, 8, 10, 12, 20, 100].map((value) => ({ value, label: `d${value}` }));
	const MODES: { value: DiceCoinMode; label: string }[] = [
		{ value: 'dice', label: 'Dice' },
		{ value: 'coin', label: 'Coin' }
	];
	const MAX_COUNT = 20;

	const latest = $derived(dice.history.find((t) => t.label.startsWith(dice.mode === 'dice' ? 'd' : 'coin')));

	function clampCount(value: number): number {
		return Math.min(MAX_COUNT, Math.max(1, Math.floor(value) || 1));
	}

	function record(entry: Omit<DiceCoinThrow, 'id'>) {
		const id = (dice.history[0]?.id ?? 0) + 1;
		dice.history = [{ id, ...entry }, ...dice.history].slice(0, 50);
	}

	function throwNow() {
		if (dice.mode === 'dice') {
			const rolls = Array.from({ length: dice.diceCount }, () => randomInt(dice.sides) + 1);
			record({
				label: `d${dice.sides} × ${dice.diceCount}`,
				sides: dice.sides,
				values: rolls.map(String),
				summary: `Total ${rolls.reduce((sum, roll) => sum + roll, 0)}`
			});
		} else {
			const flips = Array.from({ length: dice.coinCount }, () => (randomInt(2) ? 'Heads' : 'Tails'));
			const heads = flips.filter((flip) => flip === 'Heads').length;
			record({
				label: `coin × ${dice.coinCount}`,
				sides: 2,
				values: flips,
				summary: `${heads} heads, ${flips.length - heads} tails`
			});
		}
	}

	const countClass =
		'h-9 w-20 rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg focus:border-accent focus:outline-none';
</script>

<Seo {title} {description} path="/tools/dice-coin" />

<section class="flex min-h-full w-full flex-col gap-6 px-4 py-10 sm:px-6">
	<h1 class="sr-only">Dice & Coin</h1>

	<div class="flex flex-wrap items-center gap-4">
		<SegmentedControl label="Mode" options={MODES} bind:value={dice.mode} />

		{#if dice.mode === 'dice'}
			<SegmentedControl label="Sides" options={SIDES} bind:value={dice.sides} />
			<label class="flex items-center gap-2 text-xs text-fg-muted">
				Dice
				<input
					type="number"
					min="1"
					max={MAX_COUNT}
					value={dice.diceCount}
					onchange={(e) => (e.currentTarget.value = String((dice.diceCount = clampCount(e.currentTarget.valueAsNumber))))}
					class={countClass}
				/>
			</label>
		{:else}
			<label class="flex items-center gap-2 text-xs text-fg-muted">
				Coins
				<input
					type="number"
					min="1"
					max={MAX_COUNT}
					value={dice.coinCount}
					onchange={(e) => (e.currentTarget.value = String((dice.coinCount = clampCount(e.currentTarget.valueAsNumber))))}
					class={countClass}
				/>
			</label>
		{/if}
	</div>

	<div
		aria-live="polite"
		class="flex min-h-48 flex-col items-center justify-center gap-4 border border-border bg-bg-alt p-6"
	>
		{#if latest}
			{#key latest.id}
				<ul class="flex flex-wrap justify-center gap-8 pt-6">
					{#each latest.values as value, i (i)}
						<li class="flex flex-col items-center">
							<div class="dc-toss">
								{#if latest.sides === 2}
									<Coin heads={value === 'Heads'} />
								{:else}
									<Die sides={latest.sides} value={Number(value)} />
								{/if}
							</div>
							<div class="dc-shadow mt-4 h-2 w-12 rounded-[50%] bg-accent/30 blur-[3px]" aria-hidden="true"></div>
							<span class="dc-reveal mt-5 font-mono text-sm font-bold text-accent">{value}</span>
						</li>
					{/each}
				</ul>
				<p class="dc-reveal font-mono text-sm text-fg">{latest.summary}</p>
			{/key}
		{:else}
			<p class="text-sm text-fg-muted">
				{dice.mode === 'dice' ? 'Roll the dice' : 'Flip a coin'} to see the result.
			</p>
		{/if}
	</div>

	<button
		type="button"
		onclick={throwNow}
		class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-none border border-accent bg-accent px-4 py-3 font-mono text-xs tracking-wide text-bg uppercase transition hover:opacity-90"
	>
		<Dice5 class="h-4 w-4" />
		{dice.mode === 'dice' ? 'Roll' : 'Flip'}
	</button>

	<div>
		<div class="flex items-center justify-between gap-2">
			<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">History</h2>
			<ToolButton onclick={() => (dice.history = [])} disabled={!dice.history.length}>
				<Trash2 class="h-3.5 w-3.5" />
				Clear history
			</ToolButton>
		</div>
		{#if dice.history.length}
			<ul class="mt-2 max-h-64 divide-y divide-border overflow-y-auto border border-border bg-bg-alt">
				{#each dice.history as entry (entry.id)}
					<li class="flex flex-wrap items-center justify-between gap-2 px-4 py-2 font-mono text-xs">
						<span class="text-fg-muted">{entry.label}</span>
						<span class="text-fg">{entry.values.join(', ')}</span>
						<span class="text-accent">{entry.summary}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="mt-2 text-sm text-fg-muted">No throws yet.</p>
		{/if}
	</div>
</section>

<style>
	/* Keep the result hidden until the die or coin has landed. */
	@media (prefers-reduced-motion: no-preference) {
		.dc-toss {
			animation: dc-toss 1.4s;
		}
		.dc-shadow {
			animation: dc-shadow 1.4s;
		}
		.dc-reveal {
			animation: dc-reveal 0.3s 1.2s backwards;
		}
	}
	/* Thrown up, falls, and settles with one small bounce. */
	@keyframes dc-toss {
		0% {
			transform: translateY(0);
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1);
		}
		35% {
			transform: translateY(-48px);
			animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3);
		}
		68% {
			transform: translateY(0);
			animation-timing-function: ease-out;
		}
		82% {
			transform: translateY(-8px);
			animation-timing-function: ease-in;
		}
	}
	@keyframes dc-shadow {
		35% {
			transform: scale(0.55);
			opacity: 0.4;
		}
		68% {
			transform: scale(1);
			opacity: 1;
		}
		82% {
			transform: scale(0.9);
		}
	}
	@keyframes dc-reveal {
		from {
			opacity: 0;
		}
	}
</style>
