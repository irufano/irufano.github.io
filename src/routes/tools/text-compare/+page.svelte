<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';

	const title = 'Text Compare - Tools - irufano';
	const description = 'Compare two texts and see added, removed, and changed words highlighted.';

	import Trash2 from 'lucide-svelte/icons/trash-2';
	import Clipboard from 'lucide-svelte/icons/clipboard';
	import Wand2 from 'lucide-svelte/icons/wand-2';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import CircleCheck from 'lucide-svelte/icons/circle-check';
	import CircleX from 'lucide-svelte/icons/circle-x';
	import {
		textCompareState as compare,
		TEXT_COMPARE_EXAMPLE,
		type DiffView
	} from '$lib/state/text-compare.svelte';
	import { diffText, type DiffLine } from '$lib/utils/text-diff';

	type Side = 'left' | 'right';
	type UnifiedRow = { kind: 'equal' | 'removed' | 'added'; left?: number; right?: number; line: DiffLine };

	const VIEWS: { key: DiffView; label: string }[] = [
		{ key: 'split', label: 'Split' },
		{ key: 'unified', label: 'Unified' }
	];
	const SIDES: { key: Side; label: string; placeholder: string }[] = [
		{ key: 'left', label: 'Original', placeholder: 'Paste the original text...' },
		{ key: 'right', label: 'Changed', placeholder: 'Paste the changed text...' }
	];
	const LINE_CLASS = { equal: '', removed: 'bg-red-400/10', added: 'bg-green-400/10' };
	const WORD_CLASS = { equal: '', removed: 'bg-red-400/35', added: 'bg-green-400/35' };
	const SIGN = { equal: ' ', removed: '-', added: '+' };

	const buttonClass =
		'flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted';

	const hasInput = $derived(Boolean(compare.left || compare.right));

	const rows = $derived(
		diffText(compare.left, compare.right, {
			ignoreCase: compare.ignoreCase,
			ignoreWhitespace: compare.ignoreWhitespace
		})
	);

	const stats = $derived.by(() => {
		const changed = (rows ?? []).filter((row) => !row.equal);
		return {
			added: changed.filter((row) => row.right).length,
			removed: changed.filter((row) => row.left).length
		};
	});

	// Unified view lists every removed line of a block before its added lines.
	const unifiedRows = $derived.by(() => {
		const result: UnifiedRow[] = [];
		let added: UnifiedRow[] = [];
		for (const { equal, left, right } of rows ?? []) {
			if (equal && right) {
				for (const row of added) result.push(row);
				added = [];
				result.push({ kind: 'equal', left: left?.number, right: right.number, line: right });
				continue;
			}
			if (left) result.push({ kind: 'removed', left: left.number, line: left });
			if (right) added.push({ kind: 'added', right: right.number, line: right });
		}
		return result.concat(added);
	});

	async function paste(side: Side) {
		try {
			compare[side] = await navigator.clipboard.readText();
		} catch {
			// clipboard read denied or unavailable - ignore
		}
	}

	function loadExample() {
		Object.assign(compare, TEXT_COMPARE_EXAMPLE);
	}

	function swap() {
		[compare.left, compare.right] = [compare.right, compare.left];
	}

	function clearAll() {
		compare.left = '';
		compare.right = '';
	}
</script>

{#snippet lineNumber(number: number | undefined)}
	<td class="px-2 text-right align-top text-fg-muted select-none">{number ?? ''}</td>
{/snippet}

<!-- Kept on one line: the cell preserves whitespace. -->
{#snippet lineText(line: DiffLine, kind: UnifiedRow['kind'])}
	<td class={`pr-3 pl-6 -indent-4 align-top whitespace-pre-wrap wrap-anywhere text-fg ${LINE_CLASS[kind]}`}><span class="inline-block w-4 indent-0 text-fg-muted select-none">{SIGN[kind]}</span>{#each line.segments as segment, i (i)}{#if segment.changed}<mark class={`text-fg ${WORD_CLASS[kind]}`}>{segment.text}</mark>{:else}{segment.text}{/if}{/each}</td>
{/snippet}

<Seo {title} {description} path="/tools/text-compare" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Text Compare</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="flex flex-wrap items-center gap-4">
			<div class="inline-flex rounded-none border border-border">
				{#each VIEWS as view, i (view.key)}
					<button
						onclick={() => (compare.view = view.key)}
						aria-pressed={compare.view === view.key}
						class={`cursor-pointer px-3 py-1.5 font-mono text-xs tracking-wide uppercase transition ${
							i > 0 ? 'border-l border-border' : ''
						} ${compare.view === view.key ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'}`}
					>
						{view.label}
					</button>
				{/each}
			</div>
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={compare.ignoreCase} class="accent-accent" />
				Ignore case
			</label>
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={compare.ignoreWhitespace} class="accent-accent" />
				Ignore whitespace
			</label>
		</div>
		<div class="flex items-center gap-1">
			<button onclick={loadExample} class={buttonClass}>
				<Wand2 class="h-3.5 w-3.5" />
				Example
			</button>
			<button onclick={swap} disabled={!hasInput} class={buttonClass}>
				<ArrowLeftRight class="h-3.5 w-3.5" />
				Swap
			</button>
			<button onclick={clearAll} disabled={!hasInput} class={buttonClass}>
				<Trash2 class="h-3.5 w-3.5" />
				Clear
			</button>
		</div>
	</div>

	<!-- Inputs -->
	<div class="mt-6 grid gap-6 lg:grid-cols-2">
		{#each SIDES as side (side.key)}
			<div>
				<div class="flex items-center justify-between gap-2">
					<label
						for={`compare-${side.key}`}
						class="font-mono text-xs tracking-wide text-fg-muted uppercase"
					>
						{side.label}
					</label>
					<button onclick={() => paste(side.key)} class={buttonClass}>
						<Clipboard class="h-3.5 w-3.5" />
						Paste
					</button>
				</div>
				<textarea
					id={`compare-${side.key}`}
					bind:value={compare[side.key]}
					placeholder={side.placeholder}
					spellcheck="false"
					class="mt-2 block h-64 w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
				></textarea>
			</div>
		{/each}
	</div>

	<!-- Differences -->
	<div class="mt-6 flex flex-1 flex-col">
		<div class="flex flex-wrap items-baseline gap-x-3">
			<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">Differences</h2>
			<p class="font-mono text-xs text-fg-muted" role="status">
				{#if rows}
					<span class="font-bold text-accent">{stats.added}</span> added &middot;
					<span class="font-bold text-accent">{stats.removed}</span> removed
				{/if}
			</p>
		</div>

		{#if !rows}
			<p class="mt-2 flex items-start gap-1.5 text-xs text-red-400" role="alert">
				<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
				These texts are too large and too different to compare. Try smaller sections.
			</p>
		{:else if hasInput && !stats.added && !stats.removed}
			<p class="mt-2 flex items-center gap-1.5 text-xs text-accent">
				<CircleCheck class="h-3.5 w-3.5 shrink-0" />
				No differences found
			</p>
		{/if}

		<div class="mt-2 min-h-40 flex-1 overflow-x-auto border border-border bg-bg-alt">
			{#if !hasInput}
				<p class="p-4 font-mono text-sm text-fg-muted">Differences will appear here...</p>
			{:else if compare.view === 'split'}
				<table class="w-full min-w-xl table-fixed font-mono text-sm">
					<colgroup>
						<col class="w-12" />
						<col />
						<col class="w-12" />
						<col />
					</colgroup>
					<tbody>
						{#each rows ?? [] as row, i (i)}
							<tr>
								{@render lineNumber(row.left?.number)}
								{#if row.left}
									{@render lineText(row.left, row.equal ? 'equal' : 'removed')}
								{:else}
									<td class="bg-border/30"></td>
								{/if}
								{@render lineNumber(row.right?.number)}
								{#if row.right}
									{@render lineText(row.right, row.equal ? 'equal' : 'added')}
								{:else}
									<td class="bg-border/30"></td>
								{/if}
							</tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<table class="w-full table-fixed font-mono text-sm">
					<colgroup>
						<col class="w-12" />
						<col class="w-12" />
						<col />
					</colgroup>
					<tbody>
						{#each unifiedRows as row, i (i)}
							<tr>
								{@render lineNumber(row.left)}
								{@render lineNumber(row.right)}
								{@render lineText(row.line, row.kind)}
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>
	</div>
</section>
