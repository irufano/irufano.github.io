<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Case Converter - Tools - irufano';
	const description = 'Convert text to camelCase, snake_case, kebab-case, Title Case, and more at once.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import { caseConverterState, CASE_EXAMPLE } from '#lib/state/case-converter.svelte.ts';
	import { TEXT_CASES } from '#lib/utils/text-case.ts';

	const results = $derived(
		TEXT_CASES.map(({ label, convert }) => ({ label, value: convert(caseConverterState.input) }))
	);
</script>

<Seo {title} {description} path="/tools/case-converter" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Case Converter</h1>

	<div class="flex flex-wrap items-center justify-between gap-2">
		<label for="case-input" class="font-mono text-xs tracking-wide text-fg-muted uppercase">
			Text (each line is converted separately)
		</label>
		<div class="flex items-center gap-1">
			<ToolButton onclick={() => (caseConverterState.input = CASE_EXAMPLE)}>
				<Wand2 class="h-3.5 w-3.5" />
				Example
			</ToolButton>
			<PasteButton onpaste={(text) => (caseConverterState.input = text)} />
			<ToolButton
				onclick={() => (caseConverterState.input = '')}
				disabled={!caseConverterState.input}
			>
				<Trash2 class="h-3.5 w-3.5" />
				Clear
			</ToolButton>
		</div>
	</div>
	<textarea
		id="case-input"
		bind:value={caseConverterState.input}
		placeholder="Type or paste text here..."
		spellcheck="false"
		class="mt-2 block h-40 w-full shrink-0 resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
	></textarea>

	<div class="mt-6 grid gap-6 lg:grid-cols-2">
		{#each results as { label, value } (label)}
			<div class="flex min-w-0 flex-col">
				<div class="flex items-center justify-between gap-2">
					<h2 class="font-mono text-xs tracking-wide text-fg-muted">{label}</h2>
					<CopyButton text={value} label={`Copy ${label}`} />
				</div>
				<p
					class="mt-2 max-h-48 min-h-11.5 flex-1 overflow-y-auto border border-border bg-bg-alt p-3 font-mono text-sm whitespace-pre-wrap wrap-anywhere text-fg"
				>{value}</p>
			</div>
		{/each}
	</div>
</section>
