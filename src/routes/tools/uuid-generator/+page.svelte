<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'UUID Generator - Tools - irufano';
	const description = 'Generate UUID v4, UUID v7, ULID, and Nano ID, and read the time inside an id.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import { uuidGeneratorState as tool } from '#lib/state/uuid-generator.svelte.ts';
	import { formatInZone, formatRelative } from '#lib/utils/date.ts';
	import { generateIds, ID_KINDS, inspectId, type IdKind } from '#lib/utils/uuid.ts';

	const MAX_COUNT = 1000;
	const KINDS = (Object.keys(ID_KINDS) as IdKind[]).map((value) => ({
		value,
		label: ID_KINDS[value].label
	}));

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';

	const isUuid = $derived(tool.kind === 'v4' || tool.kind === 'v7');
	const output = $derived(
		tool.ids
			.map((id) => {
				if (!isUuid) return id;
				const text = tool.hyphens ? id : id.replaceAll('-', '');
				return tool.uppercase ? text.toUpperCase() : text;
			})
			.join('\n')
	);
	const inspected = $derived(tool.inspected.trim() ? inspectId(tool.inspected) : null);

	function generate() {
		// An emptied number field holds null.
		tool.count = Math.min(MAX_COUNT, Math.max(1, Math.floor(tool.count ?? 1)));
		tool.ids = generateIds(tool.kind, tool.count);
	}

	function setKind(kind: IdKind) {
		tool.kind = kind;
		generate();
	}
</script>

<Seo {title} {description} path="/tools/uuid-generator" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">UUID Generator</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		<SegmentedControl label="Kind" options={KINDS} bind:value={() => tool.kind, setKind} />
		<div class="flex items-center gap-2">
			<label for="uuid-count" class={labelClass}>Count</label>
			<input
				id="uuid-count"
				type="number"
				min="1"
				max={MAX_COUNT}
				bind:value={tool.count}
				onkeydown={(e) => e.key === 'Enter' && generate()}
				class="w-20 rounded-none border border-border bg-bg-alt px-2 py-1.5 font-mono text-xs text-fg focus:border-accent focus:outline-none"
			/>
		</div>
		{#if isUuid}
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={tool.hyphens} class="accent-accent" />
				Hyphens
			</label>
			<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
				<input type="checkbox" bind:checked={tool.uppercase} class="accent-accent" />
				Uppercase
			</label>
		{/if}
		<button
			type="button"
			onclick={generate}
			class="flex cursor-pointer items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-xs tracking-wide text-bg uppercase transition hover:opacity-90 sm:ml-auto"
		>
			<RefreshCw class="h-3.5 w-3.5" />
			Generate
		</button>
	</div>
	<p class="mt-2 text-xs text-fg-muted">{ID_KINDS[tool.kind].note}</p>

	<div class="mt-6 grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Generated -->
		<div class="grid min-w-0 grid-rows-[auto_1fr]">
			<div class="flex items-center justify-between gap-2">
				<label for="uuid-output" class={labelClass}>Generated ids</label>
				<CopyButton text={output} />
			</div>
			<textarea
				id="uuid-output"
				value={output}
				readonly
				placeholder="Generated ids will appear here..."
				spellcheck="false"
				class="mt-2 min-h-64 w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			></textarea>
		</div>

		<!-- Inspect -->
		<div class="min-w-0">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="uuid-inspect" class={labelClass}>Inspect an id</label>
				<div class="flex items-center gap-1">
					<PasteButton onpaste={(text) => (tool.inspected = text.trim())} />
					<ToolButton onclick={() => (tool.inspected = '')} disabled={!tool.inspected}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<input
				id="uuid-inspect"
				bind:value={tool.inspected}
				placeholder="Paste a UUID or ULID..."
				spellcheck="false"
				autocomplete="off"
				aria-describedby="uuid-details"
				class="mt-2 block h-11 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
			<div id="uuid-details" role="status">
				{#if inspected?.ok}
					<dl class="mt-4 divide-y divide-border border border-border bg-bg-alt font-mono text-sm">
						<div class="grid grid-cols-[6rem_1fr] gap-3 px-3 py-2">
							<dt class="text-xs leading-5 text-fg-muted">Kind</dt>
							<dd class="text-fg">{inspected.kind}</dd>
						</div>
						{#if inspected.ms !== undefined}
							<div class="grid grid-cols-[6rem_1fr] gap-3 px-3 py-2">
								<dt class="text-xs leading-5 text-fg-muted">Created</dt>
								<dd class="text-fg">
									{formatInZone(inspected.ms)}
									<span class="text-accent">({formatRelative(inspected.ms, Date.now())})</span>
								</dd>
							</div>
							<div class="grid grid-cols-[6rem_1fr] gap-3 px-3 py-2">
								<dt class="text-xs leading-5 text-fg-muted">UTC</dt>
								<dd class="wrap-anywhere text-fg">{new Date(inspected.ms).toISOString()}</dd>
							</div>
						{/if}
					</dl>
				{:else if inspected}
					<p class="mt-2 flex items-start gap-1.5 text-xs text-red-400">
						<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{inspected.error}
					</p>
				{:else}
					<p class="mt-2 text-xs text-fg-muted">
						Shows the version, and the creation time of a UUID v1, v6, v7, or ULID.
					</p>
				{/if}
			</div>
		</div>
	</div>
</section>
