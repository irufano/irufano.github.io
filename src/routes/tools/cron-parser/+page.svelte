<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';

	const title = 'Cron Parser - Tools - irufano';
	const description = 'Explain a cron expression in plain English and list its next run times.';

	import Trash2 from 'lucide-svelte/icons/trash-2';
	import CircleX from 'lucide-svelte/icons/circle-x';
	import Info from 'lucide-svelte/icons/info';
	import ToolButton from '$lib/components/ToolButton.svelte';
	import PasteButton from '$lib/components/PasteButton.svelte';
	import TimeZoneSelect from '$lib/components/TimeZoneSelect.svelte';
	import { cronParserState, CRON_PRESETS } from '$lib/state/cron-parser.svelte';
	import { formatInZone, formatRelative } from '$lib/utils/date';
	import { parseCron } from '$lib/utils/cron';

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';

	let now = $state(Date.now());
	/** Start of the run list; moves on only when the first run has passed. */
	let from = $state(Date.now());

	const timeZone = $derived(cronParserState.timeZone || undefined);
	const parsed = $derived(
		cronParserState.input.trim() ? parseCron(cronParserState.input, timeZone) : null
	);
	const runs = $derived(parsed?.ok ? parsed.nextRuns(from) : []);

	$effect(() => {
		const timer = setInterval(() => {
			now = Date.now();
			if (runs[0] <= now) from = now;
		}, 1000);
		return () => clearInterval(timer);
	});
</script>

<Seo {title} {description} path="/tools/cron-parser" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Cron Parser</h1>

	<div class="grid items-end gap-x-6 gap-y-4 lg:grid-cols-[1fr_20rem]">
		<div class="min-w-0">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="cron-input" class={labelClass}>Cron expression</label>
				<div class="flex items-center gap-1">
					<PasteButton onpaste={(text) => (cronParserState.input = text.trim())} />
					<ToolButton onclick={() => (cronParserState.input = '')} disabled={!cronParserState.input}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<input
				id="cron-input"
				bind:value={cronParserState.input}
				placeholder="0 9 * * 1-5"
				spellcheck="false"
				autocomplete="off"
				aria-invalid={parsed?.ok === false}
				aria-describedby="cron-status"
				class="mt-2 block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
		</div>
		<div>
			<TimeZoneSelect id="cron-zone" bind:value={cronParserState.timeZone} />
		</div>
	</div>

	<div class="mt-4 flex flex-wrap gap-1">
		{#each CRON_PRESETS as preset (preset.expression)}
			<ToolButton onclick={() => (cronParserState.input = preset.expression)}>
				{preset.label}
			</ToolButton>
		{/each}
	</div>

	<div id="cron-status" class="mt-6">
		{#if parsed?.ok}
			<p class="text-lg font-bold text-fg">{parsed.description}</p>
			{#if parsed.eitherDay}
				<p class="mt-2 flex items-start gap-1.5 text-xs text-fg-muted">
					<Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
					Day of month and day of week are both set, so it runs when either one matches.
				</p>
			{/if}
		{:else if parsed}
			<p class="flex items-start gap-1.5 text-xs text-red-400">
				<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
				{parsed.error}
			</p>
		{:else}
			<p class="text-xs text-fg-muted">
				Use five fields, add seconds in front for six, or add a year at the end for seven. Nicknames
				such as @daily also work.
			</p>
		{/if}
	</div>

	{#if parsed?.ok}
		{#if parsed.fields.length}
			<dl class="mt-6 flex flex-wrap gap-3">
				{#each parsed.fields as field (field.label)}
					<div class="min-w-32 flex-1 border border-border bg-bg-alt p-3">
						<dt class={labelClass}>{field.label}</dt>
						<dd class="mt-1 font-mono text-sm font-bold wrap-anywhere text-accent">{field.value}</dd>
						<dd class="mt-1 font-mono text-xs text-fg-muted">{field.range}</dd>
					</div>
				{/each}
			</dl>
		{/if}

		<h2 class={`mt-6 ${labelClass}`}>Next runs</h2>
		{#if runs.length}
			<ol class="mt-2 divide-y divide-border border border-border bg-bg-alt">
				{#each runs as run (run)}
					<li class="flex flex-wrap justify-between gap-x-4 px-3 py-2 font-mono text-sm">
						<span class="text-fg">{formatInZone(run, timeZone)}</span>
						<span class="text-fg-muted">{formatRelative(run, now)}</span>
					</li>
				{/each}
			</ol>
		{:else}
			<p class="mt-2 border border-border bg-bg-alt p-3 text-sm text-fg-muted">
				This schedule never runs again.
			</p>
		{/if}
	{:else}
		<div
			class="mt-6 flex min-h-64 flex-1 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
		>
			The schedule and its next runs will appear here.
		</div>
	{/if}
</section>
