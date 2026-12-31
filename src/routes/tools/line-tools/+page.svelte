<script lang="ts">
	import Select from '#lib/components/Select.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Line Tools - Tools - irufano';
	const description = 'Sort, deduplicate, trim, wrap, split, and join lines of text.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import {
		lineToolsState,
		DEFAULT_LINE_OPTIONS,
		LINE_TOOLS_EXAMPLE
	} from '#lib/state/line-tools.svelte.ts';
	import { DELIMITERS, processLines, type LineSort } from '#lib/utils/text-lines.ts';

	const TOGGLES = [
		{ key: 'trim', label: 'Trim' },
		{ key: 'removeEmpty', label: 'Remove empty' },
		{ key: 'unique', label: 'Remove duplicates' },
		{ key: 'ignoreCase', label: 'Ignore case' },
		{ key: 'reverse', label: 'Reverse' }
	] as const;
	const SORTS: { key: LineSort; label: string }[] = [
		{ key: 'none', label: 'Keep order' },
		{ key: 'asc', label: 'A to Z' },
		{ key: 'desc', label: 'Z to A' },
		{ key: 'length', label: 'Shortest first' }
	];
	const DELIMITER_FIELDS = [
		{ key: 'split', custom: 'customSplit', label: 'Split by' },
		{ key: 'join', custom: 'customJoin', label: 'Join with' }
	] as const;
	const AFFIXES = [
		{ key: 'prefix', label: 'Prefix' },
		{ key: 'suffix', label: 'Suffix' }
	] as const;

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const fieldClass =
		'mt-2 block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';
	const selectClass = fieldClass.replace('mt-2 ', '');
	const textareaClass =
		'mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';

	const options = $derived(lineToolsState.options);
	const result = $derived(processLines(lineToolsState.input, options));

	function loadExample() {
		lineToolsState.input = LINE_TOOLS_EXAMPLE.input;
		lineToolsState.options = { ...LINE_TOOLS_EXAMPLE.options };
	}

	function resetOptions() {
		lineToolsState.options = { ...DEFAULT_LINE_OPTIONS };
	}
</script>

<Seo {title} {description} path="/tools/line-tools" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Line Tools</h1>

	<!-- Options -->
	<div class="grid grid-cols-2 items-start gap-4 lg:grid-cols-5">
		{#each DELIMITER_FIELDS as field (field.key)}
			<div>
				<label for={`line-${field.key}`} class={labelClass}>{field.label}</label>
				<Select id={`line-${field.key}`} bind:value={options[field.key]} wrapperClass="mt-2" class={selectClass}>
					{#each Object.entries(DELIMITERS) as [key, { label }] (key)}
						<option value={key}>{label}</option>
					{/each}
					<option value="custom">Custom</option>
				</Select>
				{#if options[field.key] === 'custom'}
					<input
						bind:value={options[field.custom]}
						aria-label={`${field.label} custom delimiter`}
						placeholder="e.g. | or \n"
						spellcheck="false"
						class={fieldClass}
					/>
				{/if}
			</div>
		{/each}
		<div class="col-span-2 lg:col-span-1">
			<label for="line-sort" class={labelClass}>Sort</label>
			<Select id="line-sort" bind:value={options.sort} wrapperClass="mt-2" class={selectClass}>
				{#each SORTS as sort (sort.key)}
					<option value={sort.key}>{sort.label}</option>
				{/each}
			</Select>
		</div>
		{#each AFFIXES as affix (affix.key)}
			<div>
				<label for={`line-${affix.key}`} class={labelClass}>{affix.label}</label>
				<input
					id={`line-${affix.key}`}
					bind:value={options[affix.key]}
					spellcheck="false"
					autocomplete="off"
					class={fieldClass}
				/>
			</div>
		{/each}
	</div>
	<div class="mt-4 flex flex-wrap items-center justify-between gap-4">
		<div class="flex flex-wrap items-center gap-4">
			{#each TOGGLES as toggle (toggle.key)}
				<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
					<input type="checkbox" bind:checked={options[toggle.key]} class="accent-accent" />
					{toggle.label}
				</label>
			{/each}
		</div>
		<ToolButton onclick={resetOptions}>
			<RotateCcw class="h-3.5 w-3.5" />
			Reset options
		</ToolButton>
	</div>

	<div class="mt-6 grid flex-1 gap-6 lg:grid-cols-2">
		<!-- Input -->
		<div class="grid grid-rows-[auto_1fr]">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-baseline gap-x-3">
					<label for="line-input" class={labelClass}>Input</label>
					<p class="font-mono text-xs text-fg-muted">
						<span class="font-bold text-accent">{result.inputCount}</span>
						{result.inputCount === 1 ? 'item' : 'items'}
					</p>
				</div>
				<div class="flex items-center gap-1">
					<ToolButton onclick={loadExample}>
						<Wand2 class="h-3.5 w-3.5" />
						Example
					</ToolButton>
					<PasteButton onpaste={(text) => (lineToolsState.input = text)} />
					<ToolButton onclick={() => (lineToolsState.input = '')} disabled={!lineToolsState.input}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<textarea
				id="line-input"
				bind:value={lineToolsState.input}
				placeholder="Paste a list here..."
				spellcheck="false"
				class={textareaClass}
			></textarea>
		</div>

		<!-- Output -->
		<div class="grid grid-rows-[auto_1fr]">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-baseline gap-x-3">
					<label for="line-output" class={labelClass}>Output</label>
					<p class="font-mono text-xs text-fg-muted" role="status">
						<span class="font-bold text-accent">{result.outputCount}</span>
						{result.outputCount === 1 ? 'item' : 'items'}
					</p>
				</div>
				<CopyButton text={result.output} />
			</div>
			<textarea
				id="line-output"
				value={result.output}
				readonly
				placeholder="Processed text will appear here..."
				spellcheck="false"
				class={textareaClass}
			></textarea>
		</div>
	</div>
</section>
