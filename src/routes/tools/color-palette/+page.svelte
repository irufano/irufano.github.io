<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Color Palette Generator - Tools - irufano';
	const description =
		'Build color harmonies and a 50-950 shade scale from one color, and copy them as CSS variables.';

	import Check from '@lucide/svelte/icons/check';
	import Shuffle from '@lucide/svelte/icons/shuffle';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import { colorPaletteState } from '#lib/state/color-palette.svelte.ts';
	import { colorHarmonies, hexToRgb, rgbToHex, shadeScale } from '#lib/utils/color.ts';
	import { randomBytes } from '#lib/utils/random.ts';
	import { bytesToHex } from '#lib/utils/bytes.ts';

	// The palette keeps showing the last valid colour while the field is being edited.
	let base = $state(hexToRgb(colorPaletteState.hex) ?? { r: 59, g: 130, b: 246 });
	const valid = $derived(hexToRgb(colorPaletteState.hex) !== null);

	$effect(() => {
		const parsed = hexToRgb(colorPaletteState.hex);
		if (parsed) base = parsed;
	});

	const shades = $derived(shadeScale(base));
	const harmonies = $derived(colorHarmonies(base));
	const css = $derived(
		`:root {\n${shades.map((s) => `  --color-primary-${s.step}: ${s.hex};`).join('\n')}\n}`
	);

	let copiedKey = $state('');

	async function copy(key: string, hex: string) {
		try {
			await navigator.clipboard.writeText(hex);
		} catch {
			// clipboard write denied or unavailable - ignore
			return;
		}
		copiedKey = key;
		setTimeout(() => (copiedKey = ''), 1500);
	}
</script>

<Seo {title} {description} path="/tools/color-palette" />

{#snippet swatch(key: string, hex: string, caption: string)}
	<button
		type="button"
		onclick={() => copy(key, hex)}
		aria-label={`Copy ${hex}`}
		class="group flex min-w-0 flex-1 basis-20 cursor-pointer flex-col border border-border bg-bg-alt text-left transition hover:border-accent/50"
	>
		<span class="flex h-16 items-center justify-center" style={`background-color: ${hex}`}>
			{#if copiedKey === key}
				<span class="bg-bg p-1"><Check class="h-4 w-4 text-accent" /></span>
			{/if}
		</span>
		<span class="px-2 py-1.5 font-mono text-xs">
			<span class="block text-fg-muted">{caption}</span>
			<span class="block text-fg">{hex}</span>
		</span>
	</button>
{/snippet}

<section class="flex min-h-full w-full flex-col gap-6 px-4 py-10 sm:px-6">
	<h1 class="sr-only">Color Palette Generator</h1>

	<div>
		<label for="palette-hex" class="font-mono text-xs tracking-wide text-fg-muted uppercase">
			Base color (HEX)
		</label>
		<div class="mt-2 flex flex-wrap items-center gap-2">
			<input
				type="color"
				aria-label="Pick base color"
				value={rgbToHex(base)}
				oninput={(e) => (colorPaletteState.hex = e.currentTarget.value)}
				class="h-9 w-9 cursor-pointer border border-border bg-transparent p-0"
			/>
			<input
				id="palette-hex"
				bind:value={colorPaletteState.hex}
				spellcheck="false"
				autocomplete="off"
				aria-invalid={!valid}
				class={`h-9 w-40 rounded-none border bg-bg-alt px-3 font-mono text-sm text-fg focus:outline-none ${
					valid ? 'border-border focus:border-accent' : 'border-red-400/60'
				}`}
			/>
			<ToolButton onclick={() => (colorPaletteState.hex = '#' + bytesToHex(randomBytes(3)))}>
				<Shuffle class="h-3.5 w-3.5" />
				Random
			</ToolButton>
		</div>
	</div>

	<div>
		<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">
			Shades <span class="normal-case">&middot; click a color to copy it</span>
		</h2>
		<div class="mt-2 flex flex-wrap gap-1">
			{#each shades as shade (shade.step)}
				{@render swatch(`shade-${shade.step}`, shade.hex, String(shade.step))}
			{/each}
		</div>
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		{#each harmonies as harmony (harmony.name)}
			<div>
				<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">{harmony.name}</h2>
				<div class="mt-2 flex gap-1">
					{#each harmony.colors as hex, i (i)}
						{@render swatch(`${harmony.name}-${i}`, hex, String(i + 1))}
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<div>
		<div class="flex items-center justify-between gap-2">
			<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">CSS variables</h2>
			<CopyButton text={css} label="Copy CSS variables" />
		</div>
		<pre
			class="mt-2 overflow-x-auto border border-border bg-bg-alt p-4 font-mono text-sm text-fg">{css}</pre>
	</div>
</section>
