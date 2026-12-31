<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Timestamp Converter - Tools - irufano';
	const description = 'Convert Unix timestamps to dates and dates to Unix time, in any time zone.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Clock from '@lucide/svelte/icons/clock';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import TimeZoneSelect from '#lib/components/TimeZoneSelect.svelte';
	import { timestampConverterState } from '#lib/state/timestamp-converter.svelte.ts';
	import { formatInZone, formatRelative, offsetToMs, zoneOffset } from '#lib/utils/date.ts';
	import { parseTimestamp } from '#lib/utils/timestamp.ts';

	let now = $state(Date.now());

	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(timer);
	});

	const timeZone = $derived(timestampConverterState.timeZone || undefined);
	const parsed = $derived(
		timestampConverterState.input.trim()
			? parseTimestamp(timestampConverterState.input, timeZone)
			: null
	);

	function isoInZone(ms: number): string {
		const offset = zoneOffset(ms, timeZone);
		const wall = new Date(ms + offsetToMs(offset));
		// Within a day of the largest date, the shifted time no longer fits in a Date.
		return Number.isNaN(wall.getTime()) ? '' : wall.toISOString().slice(0, -1) + offset;
	}

	const results = $derived.by(() => {
		if (!parsed?.ok) return [];
		const { ms } = parsed;
		const date = new Date(ms);
		return [
			{ label: 'Unix seconds', value: String(Math.floor(ms / 1000)) },
			{ label: 'Unix milliseconds', value: String(ms) },
			{ label: 'Date in time zone', value: formatInZone(ms, timeZone) },
			{ label: 'ISO 8601 in time zone', value: isoInZone(ms) },
			{ label: 'ISO 8601 UTC', value: date.toISOString() },
			{ label: 'HTTP date', value: date.toUTCString() }
		];
	});
</script>

<Seo {title} {description} path="/tools/timestamp-converter" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Timestamp Converter</h1>

	<div class="grid items-end gap-x-6 gap-y-4 lg:grid-cols-[1fr_20rem]">
		<div class="min-w-0">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label
					for="timestamp-input"
					class="font-mono text-xs tracking-wide text-fg-muted uppercase"
				>
					Timestamp or date
				</label>
				<div class="flex items-center gap-1">
					<ToolButton onclick={() => (timestampConverterState.input = String(Date.now()))}>
						<Clock class="h-3.5 w-3.5" />
						Now
					</ToolButton>
					<PasteButton onpaste={(text) => (timestampConverterState.input = text.trim())} />
					<ToolButton
						onclick={() => (timestampConverterState.input = '')}
						disabled={!timestampConverterState.input}
					>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<input
				id="timestamp-input"
				bind:value={timestampConverterState.input}
				placeholder="1767225600 or 2026-01-01 09:30"
				spellcheck="false"
				autocomplete="off"
				aria-invalid={parsed?.ok === false}
				aria-describedby="timestamp-status"
				class="mt-2 block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
		</div>
		<div>
			<TimeZoneSelect id="timestamp-zone" bind:value={timestampConverterState.timeZone} />
		</div>
	</div>

	<div id="timestamp-status" class="mt-2 min-h-4 text-xs">
		{#if parsed?.ok}
			<p class="font-mono text-fg-muted">
				{parsed.format} &middot;
				<span class="font-bold text-accent">{formatRelative(parsed.ms, now)}</span>
			</p>
		{:else if parsed}
			<p class="flex items-start gap-1.5 text-red-400">
				<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
				{parsed.error}
			</p>
		{:else}
			<p class="text-fg-muted">
				Seconds, milliseconds, microseconds, and nanoseconds are detected by size. A date without an
				offset is read in the selected time zone.
			</p>
		{/if}
	</div>

	{#if results.length}
		<div class="mt-6 grid gap-6 lg:grid-cols-2">
			{#each results as { label, value } (label)}
				<div class="flex min-w-0 flex-col">
					<div class="flex items-center justify-between gap-2">
						<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">{label}</h2>
						<CopyButton text={value} label={`Copy ${label}`} />
					</div>
					<p
						class="mt-2 min-h-11.5 border border-border bg-bg-alt p-3 font-mono text-sm wrap-anywhere text-fg"
					>
						{value}
					</p>
				</div>
			{/each}
		</div>
	{:else}
		<div
			class="mt-6 flex min-h-64 flex-1 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
		>
			Converted formats will appear here.
		</div>
	{/if}
</section>
