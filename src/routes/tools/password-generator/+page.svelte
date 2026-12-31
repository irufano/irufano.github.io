<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Password & Secret Generator - Tools - irufano';
	const description = 'Generate random passwords, passphrases, and secrets for API keys and tokens.';

	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import LocalOnlyNote from '#lib/components/LocalOnlyNote.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import {
		passwordGeneratorState as tool,
		type PasswordKind
	} from '#lib/state/password-generator.svelte.ts';
	import {
		CHARACTER_SETS,
		describeStrength,
		generatePassphrase,
		generatePassword,
		generateSecret,
		passphraseBits,
		passwordBits,
		SECRET_ENCODINGS,
		type CharacterSet,
		type SecretOptions
	} from '#lib/utils/password.ts';

	const KINDS: { value: PasswordKind; label: string }[] = [
		{ value: 'password', label: 'Password' },
		{ value: 'passphrase', label: 'Passphrase' },
		{ value: 'secret', label: 'Secret' }
	];
	const SETS = Object.keys(CHARACTER_SETS) as CharacterSet[];
	const ENCODINGS = (Object.keys(SECRET_ENCODINGS) as SecretOptions['encoding'][]).map((value) => ({
		value,
		label: SECRET_ENCODINGS[value].label
	}));
	const SEPARATORS = [
		{ value: '-', label: 'Hyphen' },
		{ value: '.', label: 'Dot' },
		{ value: '_', label: 'Underscore' },
		{ value: ' ', label: 'Space' }
	];

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const checkClass = 'flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg';

	let results = $state<string[]>([]);

	function generate() {
		results = Array.from({ length: tool.count }, () => {
			if (tool.kind === 'password') return generatePassword(tool.password);
			if (tool.kind === 'passphrase') return generatePassphrase(tool.passphrase);
			return generateSecret(tool.secret);
		}).filter(Boolean);
	}

	// Runs in the browser only, on load and whenever an option changes.
	$effect(generate);

	const bits = $derived.by(() => {
		if (tool.kind === 'password') return passwordBits(tool.password);
		if (tool.kind === 'passphrase') return passphraseBits(tool.passphrase);
		return tool.secret.bytes * 8;
	});
</script>

<Seo {title} {description} path="/tools/password-generator" />

{#snippet slider(id: string, label: string, value: number, min: number, max: number, set: (value: number) => void)}
	<div class="w-full sm:w-72">
		<div class="flex items-baseline justify-between gap-2">
			<label for={id} class={labelClass}>{label}</label>
			<output for={id} class="font-mono text-sm font-bold text-accent">{value}</output>
		</div>
		<input
			{id}
			type="range"
			{min}
			{max}
			{value}
			oninput={(e) => set(e.currentTarget.valueAsNumber)}
			class="mt-2 block w-full cursor-pointer accent-accent"
		/>
	</div>
{/snippet}

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Password & Secret Generator</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		<SegmentedControl label="Kind" options={KINDS} bind:value={tool.kind} />
		<button
			type="button"
			onclick={generate}
			disabled={!bits}
			class="flex cursor-pointer items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-xs tracking-wide text-bg uppercase transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
		>
			<RefreshCw class="h-3.5 w-3.5" />
			Generate
		</button>
	</div>

	<div class="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 border border-border bg-bg-alt p-4">
		{#if tool.kind === 'password'}
			{@render slider('password-length', 'Length', tool.password.length, 8, 128, (value) => (tool.password.length = value))}
			<div class="flex flex-wrap items-center gap-4">
				{#each SETS as set (set)}
					<label class={checkClass}>
						<input type="checkbox" bind:checked={tool.password.sets[set]} class="accent-accent" />
						{CHARACTER_SETS[set].label}
					</label>
				{/each}
				<label class={checkClass}>
					<input type="checkbox" bind:checked={tool.password.avoidLookalikes} class="accent-accent" />
					Avoid lookalikes (I l 1 O 0 o)
				</label>
			</div>
		{:else if tool.kind === 'passphrase'}
			{@render slider('passphrase-words', 'Words', tool.passphrase.words, 3, 12, (value) => (tool.passphrase.words = value))}
			<SegmentedControl
				label="Separator"
				options={SEPARATORS}
				bind:value={tool.passphrase.separator}
			/>
			<label class={checkClass}>
				<input type="checkbox" bind:checked={tool.passphrase.capitalize} class="accent-accent" />
				Capitalize words
			</label>
		{:else}
			{@render slider('secret-bytes', 'Bytes', tool.secret.bytes, 8, 128, (value) => (tool.secret.bytes = value))}
			<SegmentedControl label="Encoding" options={ENCODINGS} bind:value={tool.secret.encoding} />
		{/if}
		{@render slider('password-count', 'Count', tool.count, 1, 20, (value) => (tool.count = value))}
	</div>

	<!-- Results -->
	<div class="mt-6 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-baseline gap-x-3">
			<h2 class={labelClass}>Results</h2>
			{#if results.length}
				<p class="font-mono text-xs text-fg-muted">
					{describeStrength(bits)} &middot;
					<span class="font-bold text-accent">{Math.floor(bits)}</span> bits of entropy
				</p>
			{/if}
		</div>
		<CopyButton text={results.join('\n')} label="Copy all results" />
	</div>
	{#if results.length}
		<ul class="mt-2 divide-y divide-border border border-border bg-bg-alt">
			{#each results as result, i (i)}
				<li class="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
					<code class="min-w-0 font-mono text-sm break-all whitespace-pre-wrap text-fg">{result}</code>
					<CopyButton text={result} label={`Copy result ${i + 1}`} />
				</li>
			{/each}
		</ul>
	{:else}
		<p
			class="mt-2 flex min-h-64 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
		>
			{bits ? 'Results will appear here.' : 'Select at least one set of characters.'}
		</p>
	{/if}

	<LocalOnlyNote />
</section>
