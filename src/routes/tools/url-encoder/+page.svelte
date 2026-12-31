<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'URL Encoder & Parser - Tools - irufano';
	const description = 'Encode or decode URL text, or split a URL into parts and edit its query.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import { urlEncoderState as tool, URL_EXAMPLES, type UrlMode } from '#lib/state/url-encoder.svelte.ts';
	import {
		decodeUrl,
		encodeUrl,
		parseUrl,
		readParams,
		writeParam,
		type QueryParam,
		type UrlCodecOptions,
		type UrlCodecResult
	} from '#lib/utils/url.ts';

	const MODES: { value: UrlMode; label: string }[] = [
		{ value: 'encode', label: 'Encode' },
		{ value: 'decode', label: 'Decode' },
		{ value: 'parse', label: 'Parse' }
	];
	const SCOPES: { value: UrlCodecOptions['scope']; label: string }[] = [
		{ value: 'component', label: 'Component' },
		{ value: 'url', label: 'Full URL' }
	];

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const textareaClass =
		'mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';
	const fieldClass =
		'h-9 w-full min-w-0 rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';

	const input = $derived(tool.inputs[tool.mode]);
	const result = $derived.by((): UrlCodecResult => {
		if (tool.mode === 'decode') return decodeUrl(input, tool.options);
		return { ok: true, value: tool.mode === 'encode' ? encodeUrl(input, tool.options) : '' };
	});
	const output = $derived(result.ok ? result.value : '');

	const parsed = $derived(tool.mode === 'parse' && input.trim() ? parseUrl(input) : null);
	const params = $derived(parsed?.ok ? readParams(input) : []);

	function setInput(text: string) {
		tool.inputs[tool.mode] = text;
	}

	function swap() {
		const next = tool.mode === 'encode' ? 'decode' : 'encode';
		tool.inputs[next] = output;
		tool.mode = next;
	}

	function setParam(index: number, param: QueryParam | null) {
		tool.inputs.parse = writeParam(tool.inputs.parse, index, param);
	}
</script>

<Seo {title} {description} path="/tools/url-encoder" />

{#snippet inputActions()}
	<div class="flex items-center gap-1">
		<ToolButton onclick={() => setInput(URL_EXAMPLES[tool.mode])}>
			<Wand2 class="h-3.5 w-3.5" />
			Example
		</ToolButton>
		<PasteButton onpaste={setInput} />
		<ToolButton onclick={() => setInput('')} disabled={!input}>
			<Trash2 class="h-3.5 w-3.5" />
			Clear
		</ToolButton>
	</div>
{/snippet}

{#snippet problem(message: string)}
	<p class="mt-2 flex items-start gap-1.5 text-xs text-red-400">
		<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
		{message}
	</p>
{/snippet}

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">URL Encoder & Parser</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		<SegmentedControl label="Mode" options={MODES} bind:value={tool.mode} />
		{#if tool.mode !== 'parse'}
			<SegmentedControl label="Scope" options={SCOPES} bind:value={tool.options.scope} />
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={tool.options.plusForSpace} class="accent-accent" />
				Space as + (form data)
			</label>
			<ToolButton onclick={swap} disabled={!output}>
				<ArrowLeftRight class="h-3.5 w-3.5" />
				Swap
			</ToolButton>
		{/if}
	</div>

	{#if tool.mode === 'parse'}
		<div class="mt-6">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="url-parse-input" class={labelClass}>URL</label>
				<div class="flex flex-wrap items-center gap-1">
					{@render inputActions()}
					<CopyButton text={input} label="Copy URL" />
				</div>
			</div>
			<textarea
				id="url-parse-input"
				bind:value={tool.inputs.parse}
				rows="3"
				placeholder="Paste a URL here..."
				spellcheck="false"
				class="mt-2 block w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			></textarea>
			<div role="status">
				{#if parsed?.ok === false}{@render problem(parsed.error)}{/if}
			</div>
		</div>

		{#if parsed?.ok}
			<div class="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
				<div class="min-w-0">
					<h2 class={labelClass}>Parts</h2>
					<dl class="mt-2 divide-y divide-border border border-border bg-bg-alt">
						{#each parsed.parts as part (part.label)}
							<div class="grid grid-cols-[7.5rem_1fr] gap-3 px-3 py-2">
								<dt class="font-mono text-xs leading-5 text-fg-muted">{part.label}</dt>
								<dd class="min-w-0 font-mono text-sm wrap-anywhere text-fg">{part.value}</dd>
							</div>
						{/each}
					</dl>
				</div>

				<div class="min-w-0">
					<div class="flex items-center justify-between gap-2">
						<h2 class={labelClass}>
							Query parameters <span class="font-bold text-accent">{params.length}</span>
						</h2>
						<ToolButton onclick={() => setParam(params.length, { key: '', value: '' })}>
							<Plus class="h-3.5 w-3.5" />
							Add
						</ToolButton>
					</div>
					{#if params.length}
						<ul class="mt-2 space-y-2">
							{#each params as param, i (i)}
								<li class="grid grid-cols-[1fr_2fr_auto] gap-1">
									<input
										value={param.key}
										oninput={(e) => setParam(i, { ...param, key: e.currentTarget.value })}
										aria-label={`Parameter ${i + 1} name`}
										placeholder="name"
										spellcheck="false"
										autocomplete="off"
										class={fieldClass}
									/>
									<input
										value={param.value}
										oninput={(e) => setParam(i, { ...param, value: e.currentTarget.value })}
										aria-label={`Parameter ${i + 1} value`}
										placeholder="value"
										spellcheck="false"
										autocomplete="off"
										class={fieldClass}
									/>
									<ToolButton
										onclick={() => setParam(i, null)}
										aria-label={`Remove parameter ${i + 1}`}
									>
										<X class="h-3.5 w-3.5" />
									</ToolButton>
								</li>
							{/each}
						</ul>
						<p class="mt-2 text-xs text-fg-muted">Edits here are written back into the URL above.</p>
					{:else}
						<p
							class="mt-2 border border-dashed border-border p-4 text-center text-sm text-fg-muted"
						>
							This URL has no query parameters.
						</p>
					{/if}
				</div>
			</div>
		{:else}
			<div
				class="mt-6 flex min-h-64 flex-1 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
			>
				The parts of the URL will appear here.
			</div>
		{/if}
	{:else}
		<div class="mt-6 grid flex-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-y-0">
			<!-- Input -->
			<div class="grid min-w-0 grid-cols-1 grid-rows-[auto_1fr_auto] lg:row-span-3 lg:grid-rows-subgrid">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<label for="url-input" class={labelClass}>
						{tool.mode === 'encode' ? 'Text' : 'Encoded text'}
					</label>
					{@render inputActions()}
				</div>
				<textarea
					id="url-input"
					bind:value={tool.inputs[tool.mode]}
					placeholder={tool.mode === 'encode' ? 'Text to encode...' : 'Text to decode...'}
					spellcheck="false"
					class={textareaClass}
				></textarea>
				<div role="status">
					{#if !result.ok}{@render problem(result.error)}{/if}
				</div>
			</div>

			<!-- Output -->
			<div class="grid min-w-0 grid-cols-1 grid-rows-[auto_1fr_auto] lg:row-span-3 lg:grid-rows-subgrid">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<label for="url-output" class={labelClass}>
						{tool.mode === 'encode' ? 'Encoded text' : 'Text'}
					</label>
					<CopyButton text={output} />
				</div>
				<textarea
					id="url-output"
					value={output}
					readonly
					placeholder="Result will appear here..."
					spellcheck="false"
					class={textareaClass}
				></textarea>
				<p class="mt-2 text-xs text-fg-muted">
					{tool.options.scope === 'component'
						? 'Component covers every reserved character. Use it for a single query value or path segment.'
						: 'Full URL leaves the characters that structure a URL alone, such as : / ? & = and #.'}
				</p>
			</div>
		</div>
	{/if}
</section>
