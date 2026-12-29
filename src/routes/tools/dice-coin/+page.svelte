<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';

	const title = 'Dice & Coin - Tools - irufano';
	const description = 'Roll dice from d4 to d100 or flip coins, with totals and history.';

	import Dice5 from 'lucide-svelte/icons/dice-5';
	import Trash2 from 'lucide-svelte/icons/trash-2';
	import ToolButton from '$lib/components/ToolButton.svelte';
	import SegmentedControl from '$lib/components/SegmentedControl.svelte';
	import { diceCoinState as dice, type DiceCoinMode, type DiceCoinThrow } from '$lib/state/dice-coin.svelte';
	import { randomInt } from '$lib/utils/random';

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
				values: rolls.map(String),
				summary: `Total ${rolls.reduce((sum, roll) => sum + roll, 0)}`
			});
		} else {
			const flips = Array.from({ length: dice.coinCount }, () => (randomInt(2) ? 'Heads' : 'Tails'));
			const heads = flips.filter((flip) => flip === 'Heads').length;
			record({
				label: `coin × ${dice.coinCount}`,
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
				<ul class="flex flex-wrap justify-center gap-2">
					{#each latest.values as value, i (i)}
						<li
							class={`flex h-16 min-w-16 items-center justify-center border border-accent bg-accent/10 px-2 font-mono font-bold text-accent motion-safe:animate-[dc-drop_0.35s_ease-out] ${
								dice.mode === 'coin' ? 'rounded-full text-sm' : 'text-2xl'
							}`}
						>
							{value}
						</li>
					{/each}
				</ul>
			{/key}
			<p class="font-mono text-sm text-fg">{latest.summary}</p>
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
	@keyframes -global-dc-drop {
		from {
			opacity: 0;
			transform: translateY(-12px) rotate(-12deg);
		}
	}
</style>
