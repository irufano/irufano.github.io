<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Invisible Character Detector - Tools - irufano';
	const description =
		'Find and remove zero-width characters, special spaces, smart quotes, and lookalike letters.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import {
		invisibleCharactersState as detector,
		INVISIBLE_EXAMPLE
	} from '#lib/state/invisible-characters.svelte.ts';
	import {
		CHARACTER_CATEGORIES,
		cleanText,
		countCharacters,
		inspectText,
		type CharacterCategory
	} from '#lib/utils/invisible-characters.ts';

	const CATEGORIES = Object.entries(CHARACTER_CATEGORIES) as [CharacterCategory, string][];

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const textareaClass =
		'mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';

	const segments = $derived(inspectText(detector.input, detector.categories));
	const cleaned = $derived(cleanText(segments));
	const found = $derived(countCharacters(segments));
	const total = $derived(found.reduce((sum, { count }) => sum + count, 0));

	const REPLACEMENT_NAMES: Record<string, string> = { '': 'removed', ' ': 'space', '\n': 'line break' };

	/** Characters without a visible shape are shown by their code point. */
	const hasShape = (category: CharacterCategory) =>
		category === 'typography' || category === 'lookalike';
</script>

<Seo {title} {description} path="/tools/invisible-characters" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Invisible Character Detector</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		{#each CATEGORIES as [key, label] (key)}
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={detector.categories[key]} class="accent-accent" />
				{label}
			</label>
		{/each}
	</div>

	<div class="mt-6 grid flex-1 gap-6 lg:grid-cols-2">
		<!-- Input -->
		<div class="grid grid-rows-[auto_1fr]">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="invisible-input" class={labelClass}>Input</label>
				<div class="flex items-center gap-1">
					<ToolButton onclick={() => (detector.input = INVISIBLE_EXAMPLE)}>
						<Wand2 class="h-3.5 w-3.5" />
						Example
					</ToolButton>
					<PasteButton onpaste={(text) => (detector.input = text)} />
					<ToolButton onclick={() => (detector.input = '')} disabled={!detector.input}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<textarea
				id="invisible-input"
				bind:value={detector.input}
				placeholder="Paste suspicious text here..."
				spellcheck="false"
				class={textareaClass}
			></textarea>
		</div>

		<!-- Output -->
		<div class="grid grid-rows-[auto_1fr]">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="invisible-output" class={labelClass}>Cleaned</label>
				<CopyButton text={cleaned} />
			</div>
			<textarea
				id="invisible-output"
				value={cleaned}
				readonly
				placeholder="Cleaned text will appear here..."
				spellcheck="false"
				class={textareaClass}
			></textarea>
		</div>
	</div>

	<!-- Findings -->
	<div class="mt-6">
		<div class="flex flex-wrap items-baseline gap-x-3">
			<h2 class={labelClass}>Findings</h2>
			<p class="font-mono text-xs text-fg-muted" role="status">
				<span class="font-bold text-accent">{total}</span>
				{total === 1 ? 'character' : 'characters'} found
			</p>
		</div>

		{#if total}
			<div class="mt-2 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
				<!-- Kept on one line: the paragraph preserves whitespace. -->
				<p class="max-h-96 overflow-y-auto border border-border bg-bg-alt p-4 font-mono text-sm whitespace-pre-wrap wrap-anywhere text-fg">{#each segments as { text, info }, i (i)}{#if info}<mark title={`${info.name} (${info.code})`} class="bg-red-400/35 text-fg">{#if hasShape(info.category)}{text}{:else}<span class="px-0.5 text-[0.65rem]">{info.code}</span>{/if}</mark>{#if info.replacement === '\n'}<br />{/if}{:else}{text}{/if}{/each}</p>
				<div class="max-h-96 overflow-auto border border-border">
					<table class="w-full text-left font-mono text-xs">
						<thead class="text-fg-muted">
							<tr class="border-b border-border">
								<th class="p-3 font-normal">Character</th>
								<th class="p-3 font-normal">Code</th>
								<th class="p-3 font-normal">Becomes</th>
								<th class="p-3 text-right font-normal">Count</th>
							</tr>
						</thead>
						<tbody>
							{#each found as { info, count } (info.char)}
								<tr class="border-b border-border last:border-b-0">
									<td class="p-3 text-fg">
										{info.name}
										{#if hasShape(info.category)}<span class="text-red-400">{info.char}</span>{/if}
									</td>
									<td class="p-3 whitespace-nowrap text-fg-muted">{info.code}</td>
									<td class="p-3 text-fg-muted">
										{REPLACEMENT_NAMES[info.replacement] ?? info.replacement}
									</td>
									<td class="p-3 text-right font-bold text-accent">{count}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		{:else if detector.input}
			<p class="mt-2 flex items-center gap-1.5 text-xs text-accent">
				<CircleCheck class="h-3.5 w-3.5 shrink-0" />
				No suspicious characters found
			</p>
		{:else}
			<p class="mt-2 text-xs text-fg-muted">
				Suspicious characters will be listed here. Emoji and scripts that need joiners are left as is.
			</p>
		{/if}
	</div>
</section>
