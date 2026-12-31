<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Cron Parser - Tools - irufano';
	const description = 'Explain a cron expression in plain English, or build one from a date and time.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import Info from '@lucide/svelte/icons/info';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import TimeZoneSelect from '#lib/components/TimeZoneSelect.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import Select from '#lib/components/Select.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import { cronParserState, CRON_PRESETS } from '#lib/state/cron-parser.svelte.ts';
	import { formatInZone, formatRelative } from '#lib/utils/date.ts';
	import { parseCron, toCron, type CronRepeat } from '#lib/utils/cron.ts';

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const inputClass =
		'block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';

	const MODES = [
		{ value: 'explain' as const, label: 'Cron to time' },
		{ value: 'build' as const, label: 'Time to cron' }
	];
	const REPEATS: { value: CronRepeat; label: string }[] = [
		{ value: 'once', label: 'Once' },
		{ value: 'hourly', label: 'Every hour' },
		{ value: 'daily', label: 'Every day' },
		{ value: 'weekdays', label: 'Every weekday' },
		{ value: 'weekly', label: 'Every week' },
		{ value: 'monthly', label: 'Every month' },
		{ value: 'yearly', label: 'Every year' }
	];

	let now = $state(Date.now());
	/** Start of the run list; moves on only when the first run has passed. */
	let from = $state(Date.now());

	const timeZone = $derived(cronParserState.timeZone || undefined);
	const building = $derived(cronParserState.mode === 'build');
	const built = $derived(toCron(cronParserState.dateTime, cronParserState.repeat));
	const expression = $derived(building ? built : cronParserState.input.trim());
	const parsed = $derived(expression ? parseCron(expression, timeZone) : null);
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

	<div>
		<SegmentedControl label="Direction" options={MODES} bind:value={cronParserState.mode} />
	</div>

	<div class="mt-4 grid items-end gap-x-6 gap-y-4 lg:grid-cols-[1fr_20rem]">
		{#if building}
			<div class="grid min-w-0 gap-4 sm:grid-cols-2">
				<div>
					<label for="cron-datetime" class={labelClass}>Date and time</label>
					<input
						id="cron-datetime"
						type="datetime-local"
						bind:value={cronParserState.dateTime}
						class={`mt-2 ${inputClass}`}
					/>
				</div>
				<div>
					<label for="cron-repeat" class={labelClass}>Repeat</label>
					<Select
						id="cron-repeat"
						bind:value={cronParserState.repeat}
						wrapperClass="mt-2"
						class={inputClass}
					>
						{#each REPEATS as repeat (repeat.value)}
							<option value={repeat.value}>{repeat.label}</option>
						{/each}
					</Select>
				</div>
			</div>
		{:else}
			<div class="min-w-0">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<label for="cron-input" class={labelClass}>Cron expression</label>
					<div class="flex items-center gap-1">
						<PasteButton onpaste={(text) => (cronParserState.input = text.trim())} />
						<ToolButton
							onclick={() => (cronParserState.input = '')}
							disabled={!cronParserState.input}
						>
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
					class={`mt-2 ${inputClass}`}
				/>
			</div>
		{/if}
		<div>
			<TimeZoneSelect id="cron-zone" bind:value={cronParserState.timeZone} />
		</div>
	</div>

	{#if building}
		<div class="mt-4 flex flex-wrap items-center justify-between gap-2">
			<span class={labelClass}>Cron expression</span>
			<CopyButton text={built} label="Copy cron expression" />
		</div>
		<output
			for="cron-datetime cron-repeat"
			class="mt-2 block min-h-12 border border-border bg-bg-alt px-3 py-2 font-mono text-2xl font-bold wrap-anywhere text-accent"
		>
			{built}
		</output>
		{#if built && cronParserState.repeat === 'once'}
			<p class="mt-2 flex items-start gap-1.5 text-xs text-fg-muted">
				<Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
				A one-time schedule needs the second and year fields, which standard five-field cron does not
				support.
			</p>
		{/if}
	{:else}
		<div class="mt-4 flex flex-wrap gap-1">
			{#each CRON_PRESETS as preset (preset.expression)}
				<ToolButton onclick={() => (cronParserState.input = preset.expression)}>
					{preset.label}
				</ToolButton>
			{/each}
		</div>
	{/if}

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
		{:else if building}
			<p class="text-xs text-fg-muted">Pick a date and time to get its cron expression.</p>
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
