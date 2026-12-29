<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';

	const title = 'JSON YAML Converter - Tools - irufano';
	const description = 'Convert JSON to YAML and YAML to JSON, with anchors and multiple documents.';

	import Trash2 from 'lucide-svelte/icons/trash-2';
	import Wand2 from 'lucide-svelte/icons/wand-2';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import CircleX from 'lucide-svelte/icons/circle-x';
	import Info from 'lucide-svelte/icons/info';
	import ToolButton from '$lib/components/ToolButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import PasteButton from '$lib/components/PasteButton.svelte';
	import { jsonYamlState, JSON_YAML_EXAMPLES, type JsonYamlMode } from '$lib/state/json-yaml.svelte';
	import { jsonToYaml, yamlToJson, type ConvertResult } from '$lib/utils/json-yaml';

	const MODES: { key: JsonYamlMode; label: string }[] = [
		{ key: 'json-to-yaml', label: 'JSON to YAML' },
		{ key: 'yaml-to-json', label: 'YAML to JSON' }
	];
	const INDENTS = [2, 4];

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const textareaClass =
		'mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';
	const segmentClass = (active: boolean) =>
		`cursor-pointer border-l border-border px-3 py-1.5 font-mono text-xs tracking-wide uppercase transition first:border-l-0 ${
			active ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
		}`;

	const toYaml = $derived(jsonYamlState.mode === 'json-to-yaml');
	const result = $derived.by((): ConvertResult => {
		const { input, indent } = jsonYamlState;
		if (!input.trim()) return { ok: true, value: '', notes: [] };
		return toYaml ? jsonToYaml(input, indent) : yamlToJson(input, indent);
	});
	const output = $derived(result.ok ? result.value : '');

	function swap() {
		jsonYamlState.input = output;
		jsonYamlState.mode = toYaml ? 'yaml-to-json' : 'json-to-yaml';
	}
</script>

<Seo {title} {description} path="/tools/json-yaml" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">JSON YAML Converter</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		<div class="inline-flex border border-border" role="group" aria-label="Direction">
			{#each MODES as mode (mode.key)}
				<button
					type="button"
					onclick={() => (jsonYamlState.mode = mode.key)}
					aria-pressed={jsonYamlState.mode === mode.key}
					class={segmentClass(jsonYamlState.mode === mode.key)}
				>
					{mode.label}
				</button>
			{/each}
		</div>
		<div class="inline-flex border border-border" role="group" aria-label="Indentation">
			{#each INDENTS as indent (indent)}
				<button
					type="button"
					onclick={() => (jsonYamlState.indent = indent)}
					aria-pressed={jsonYamlState.indent === indent}
					class={segmentClass(jsonYamlState.indent === indent)}
				>
					{indent} spaces
				</button>
			{/each}
		</div>
		<ToolButton onclick={swap} disabled={!output}>
			<ArrowLeftRight class="h-3.5 w-3.5" />
			Swap
		</ToolButton>
	</div>

	<div class="mt-6 grid flex-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-y-0">
		<!-- Input -->
		<div class="grid min-w-0 grid-cols-1 grid-rows-[auto_1fr_auto] lg:row-span-3 lg:grid-rows-subgrid">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="json-yaml-input" class={labelClass}>{toYaml ? 'JSON' : 'YAML'}</label>
				<div class="flex items-center gap-1">
					<ToolButton onclick={() => (jsonYamlState.input = JSON_YAML_EXAMPLES[jsonYamlState.mode])}>
						<Wand2 class="h-3.5 w-3.5" />
						Example
					</ToolButton>
					<PasteButton onpaste={(text) => (jsonYamlState.input = text)} />
					<ToolButton onclick={() => (jsonYamlState.input = '')} disabled={!jsonYamlState.input}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<textarea
				id="json-yaml-input"
				bind:value={jsonYamlState.input}
				placeholder={toYaml ? 'Paste JSON here...' : 'Paste YAML here...'}
				spellcheck="false"
				class={textareaClass}
			></textarea>
			<div role="status">
				{#if !result.ok}
					<div class="mt-2 flex items-start gap-1.5 text-xs text-red-400">
						<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						<pre class="min-w-0 overflow-x-auto font-mono">{result.error}</pre>
					</div>
				{/if}
			</div>
		</div>

		<!-- Output -->
		<div class="grid min-w-0 grid-cols-1 grid-rows-[auto_1fr_auto] lg:row-span-3 lg:grid-rows-subgrid">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="json-yaml-output" class={labelClass}>{toYaml ? 'YAML' : 'JSON'}</label>
				<CopyButton text={output} />
			</div>
			<textarea
				id="json-yaml-output"
				value={output}
				readonly
				placeholder="Result will appear here..."
				spellcheck="false"
				class={textareaClass}
			></textarea>
			<div role="status">
				{#if result.ok}
					{#each result.notes as note, i (i)}
						<div class="mt-2 flex items-start gap-1.5 text-xs text-fg-muted">
							<Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
							<pre class="min-w-0 overflow-x-auto font-mono">{note}</pre>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	</div>
</section>
