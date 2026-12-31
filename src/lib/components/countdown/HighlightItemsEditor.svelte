<!-- The highlight's items, edited as a form or as JSON. The saved JSON is the one source for both. -->
<script lang="ts">
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Trash from '@lucide/svelte/icons/trash-2';
	import {
		countdown,
		parseHighlights,
		HIGHLIGHT_EXAMPLE,
		MAX_HIGHLIGHT_TITLE_LENGTH,
		MAX_HIGHLIGHT_DESCRIPTION_LENGTH,
		MIN_HIGHLIGHT_SECONDS,
		MAX_HIGHLIGHT_SECONDS
	} from '#lib/state/countdown-timer.svelte.ts';

	type Item = Record<string, unknown>;

	let mode = $state<'form' | 'json'>('form');

	const highlights = $derived(parseHighlights(countdown.countdownHighlightJson));
	// unchecked, so that an item with a mistake in it can still be opened and fixed here;
	// null when the text is no list of objects at all, which only the JSON view can repair
	const rows = $derived.by((): Item[] | null => {
		if (!countdown.countdownHighlightJson.trim()) return [];
		try {
			const list: unknown = JSON.parse(countdown.countdownHighlightJson);
			const isItem = (i: unknown) => typeof i === 'object' && i !== null && !Array.isArray(i);
			return Array.isArray(list) && list.every(isItem) ? (list as Item[]) : null;
		} catch {
			return null;
		}
	});

	function write(next: Item[]) {
		countdown.countdownHighlightJson = next.length ? JSON.stringify(next, null, 2) : '';
	}

	/** An empty value leaves its key out; keys the form doesn't know are kept. */
	function set(index: number, key: string, value: string | number) {
		const next = rows!.map((row) => ({ ...row }));
		if (value === '' || Number.isNaN(value)) delete next[index][key];
		else next[index][key] = value;
		write(next);
	}

	function move(index: number, by: number) {
		const next = [...rows!];
		[next[index], next[index + by]] = [next[index + by], next[index]];
		write(next);
	}

	const text = (value: unknown) => (value === undefined ? '' : String(value));

	const fieldClass =
		'w-full border border-border bg-bg px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none';
	const labelClass = 'font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted';
	const iconClass =
		'cursor-pointer p-0.5 text-fg-muted hover:text-fg disabled:cursor-default disabled:opacity-30';
</script>

<div class="flex items-center justify-between gap-3">
	<span class={labelClass}>Items</span>
	<div class="inline-flex border border-border">
		{#each [{ id: 'form', label: 'Form' }, { id: 'json', label: 'JSON' }] as const as tab, i (tab.id)}
			<button
				onclick={() => (mode = tab.id)}
				aria-pressed={mode === tab.id}
				class={`cursor-pointer px-3 py-1 font-mono text-xs transition ${
					mode === tab.id ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
				} ${i > 0 ? 'border-l border-border' : ''}`}
			>
				{tab.label}
			</button>
		{/each}
	</div>
</div>

{#if mode === 'json'}
	<textarea
		bind:value={countdown.countdownHighlightJson}
		rows="10"
		spellcheck="false"
		aria-label="Highlight items (JSON)"
		aria-invalid={!!highlights.error}
		placeholder={'[\n  { "title": "...", "description": "...", "imageUrl": "https://...", "duration": 10 }\n]'}
		class={`mt-2 w-full resize-y border bg-bg px-2.5 py-1.5 font-mono text-xs text-fg placeholder:text-fg-muted focus:outline-none ${
			highlights.error ? 'border-red-400 focus:border-red-400' : 'border-border focus:border-accent'
		}`}
	></textarea>
{:else if rows}
	{#each rows as row, i (i)}
		<fieldset class="mt-2 space-y-2 border border-border p-2.5">
			<div class="flex items-center gap-1">
				<span class={`flex-1 ${labelClass}`}>Item {i + 1}</span>
				<button onclick={() => move(i, -1)} disabled={i === 0} aria-label={`Move item ${i + 1} up`} class={iconClass}>
					<ChevronUp class="h-4 w-4" />
				</button>
				<button onclick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Move item ${i + 1} down`} class={iconClass}>
					<ChevronDown class="h-4 w-4" />
				</button>
				<button onclick={() => write(rows.filter((_, k) => k !== i))} aria-label={`Remove item ${i + 1}`} class={iconClass}>
					<Trash class="h-4 w-4" />
				</button>
			</div>
			<input
				type="text"
				value={text(row.title)}
				oninput={(e) => set(i, 'title', e.currentTarget.value)}
				maxlength={MAX_HIGHLIGHT_TITLE_LENGTH}
				placeholder="Title (required)"
				aria-label={`Title of item ${i + 1}`}
				class={fieldClass}
			/>
			<textarea
				value={text(row.description)}
				oninput={(e) => set(i, 'description', e.currentTarget.value)}
				maxlength={MAX_HIGHLIGHT_DESCRIPTION_LENGTH}
				rows="3"
				placeholder="Description"
				aria-label={`Description of item ${i + 1}`}
				class={`resize-y ${fieldClass}`}
			></textarea>
			<div class="flex gap-2">
				<input
					type="text"
					inputmode="url"
					value={text(row.imageUrl)}
					oninput={(e) => set(i, 'imageUrl', e.currentTarget.value)}
					placeholder="Image URL"
					aria-label={`Image URL of item ${i + 1}`}
					class={fieldClass}
				/>
				<input
					type="number"
					value={text(row.duration)}
					oninput={(e) => set(i, 'duration', e.currentTarget.valueAsNumber)}
					min={MIN_HIGHLIGHT_SECONDS}
					max={MAX_HIGHLIGHT_SECONDS}
					placeholder="Sec"
					aria-label={`Seconds for item ${i + 1}`}
					class={`!w-20 shrink-0 ${fieldClass}`}
				/>
			</div>
		</fieldset>
	{/each}
	<button
		onclick={() => write([...rows, { title: `Item ${rows.length + 1}` }])}
		class="mt-2 w-full cursor-pointer border border-dashed border-border py-1.5 font-mono text-xs text-fg-muted hover:border-accent/50 hover:text-fg"
	>
		+ Add item
	</button>
{:else}
	<p class="mt-2 font-mono text-xs text-fg-muted">
		The text can't be read as a list of items. Fix it in the JSON view.
	</p>
{/if}

{#if highlights.error}
	<p class="mt-1 font-mono text-[0.65rem] text-red-400">{highlights.error}</p>
{:else}
	<p class="mt-1 font-mono text-[0.65rem] text-fg-muted">{highlights.items.length} item(s).</p>
{/if}

{#if mode === 'json'}
	<dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-mono text-[0.65rem] text-fg-muted">
		<dt class="text-fg">title</dt>
		<dd>Required, max {MAX_HIGHLIGHT_TITLE_LENGTH} characters.</dd>
		<dt class="text-fg">description</dt>
		<dd>Optional, max {MAX_HIGHLIGHT_DESCRIPTION_LENGTH} characters.</dd>
		<dt class="text-fg">imageUrl</dt>
		<dd>Optional, address of an image.</dd>
		<dt class="text-fg">duration</dt>
		<dd>
			Optional, {MIN_HIGHLIGHT_SECONDS}-{MAX_HIGHLIGHT_SECONDS} seconds (a number), in place of
			"Seconds per item".
		</dd>
	</dl>
{/if}

{#if !countdown.countdownHighlightJson.trim()}
	<button
		onclick={() => (countdown.countdownHighlightJson = HIGHLIGHT_EXAMPLE)}
		class="mt-1 cursor-pointer font-mono text-xs text-accent underline decoration-dotted"
	>
		Insert example
	</button>
{/if}
