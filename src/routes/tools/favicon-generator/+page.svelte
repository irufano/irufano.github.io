<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Favicon Generator - Tools - irufano';
	const description =
		'Generate favicon.ico, PNG icons, and the HTML tags from an image, letter, or emoji.';

	import Upload from '@lucide/svelte/icons/upload';
	import Download from '@lucide/svelte/icons/download';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import {
		faviconGeneratorState as settings,
		type FaviconShape,
		type FaviconSource
	} from '#lib/state/favicon-generator.svelte.ts';
	import { canvasToBlob, downloadBlob, loadImage } from '#lib/utils/image.ts';
	import { pngsToIco } from '#lib/utils/ico.ts';

	const PNG_FILES = [
		{ name: 'favicon-16x16.png', size: 16 },
		{ name: 'favicon-32x32.png', size: 32 },
		{ name: 'apple-touch-icon.png', size: 180 },
		{ name: 'android-chrome-192x192.png', size: 192 },
		{ name: 'android-chrome-512x512.png', size: 512 }
	];
	const ICO_SIZES = [16, 32, 48];
	const SOURCES: { value: FaviconSource; label: string }[] = [
		{ value: 'text', label: 'Text / Emoji' },
		{ value: 'image', label: 'Image' }
	];
	const SHAPES: { value: FaviconShape; label: string }[] = [
		{ value: 'square', label: 'Square' },
		{ value: 'rounded', label: 'Rounded' },
		{ value: 'circle', label: 'Circle' }
	];

	const snippet = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

	const manifest = JSON.stringify(
		{
			icons: [192, 512].map((size) => ({
				src: `/android-chrome-${size}x${size}.png`,
				sizes: `${size}x${size}`,
				type: 'image/png'
			}))
		},
		null,
		2
	);

	type Icon = { name: string; size: number; blob: Blob; url: string };

	let image = $state.raw<HTMLImageElement | null>(null);
	let icons = $state.raw<Icon[]>([]);
	let error = $state('');
	let fileInputEl = $state<HTMLInputElement>();

	$effect(() => {
		const file = settings.file;
		let stale = false;
		image = null;
		error = '';
		if (file) {
			loadImage(file).then(
				(loaded) => !stale && (image = loaded),
				(e: Error) => !stale && (error = e.message)
			);
		}
		return () => (stale = true);
	});

	type Look = {
		image: HTMLImageElement | null;
		text: string;
		background: string;
		foreground: string;
		transparent: boolean;
		shape: string;
	};

	function draw(size: number, look: Look, appleTouch: boolean): HTMLCanvasElement {
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = size;
		const context = canvas.getContext('2d')!;

		// iOS paints transparency black and rounds the corners itself.
		if (!appleTouch && look.shape !== 'square') {
			context.beginPath();
			context.roundRect(0, 0, size, size, look.shape === 'circle' ? size / 2 : size * 0.2);
			context.clip();
		}
		if (!look.transparent || appleTouch) {
			context.fillStyle = look.transparent ? '#ffffff' : look.background;
			context.fillRect(0, 0, size, size);
		}

		if (look.image) {
			const width = look.image.naturalWidth || size;
			const height = look.image.naturalHeight || size;
			const scale = size / Math.max(width, height);
			context.imageSmoothingQuality = 'high';
			context.drawImage(
				look.image,
				(size - width * scale) / 2,
				(size - height * scale) / 2,
				width * scale,
				height * scale
			);
		} else {
			context.fillStyle = look.foreground;
			context.textAlign = 'center';
			const font = (px: number) => `bold ${px}px ui-sans-serif, system-ui, sans-serif`;
			context.font = font(size * 0.65);
			const fit = Math.min(1, (size * 0.8) / context.measureText(look.text).width);
			context.font = font(size * 0.65 * fit);
			// Centres the drawn glyphs, which textBaseline 'middle' does not do for capitals or emoji.
			const box = context.measureText(look.text);
			context.fillText(
				look.text,
				size / 2,
				size / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2
			);
		}
		return canvas;
	}

	const render = (size: number, look: Look, appleTouch = false) =>
		canvasToBlob(draw(size, look, appleTouch), 'image/png');

	async function generate(look: Look): Promise<Icon[]> {
		const pngs = await Promise.all(
			PNG_FILES.map(async ({ name, size }) => ({
				name,
				size,
				blob: await render(size, look, name.startsWith('apple'))
			}))
		);
		const ico = pngsToIco(
			await Promise.all(
				ICO_SIZES.map(async (size) => ({
					size,
					png: new Uint8Array(await (await render(size, look)).arrayBuffer())
				}))
			)
		);
		return [{ name: 'favicon.ico', size: 48, blob: ico }, ...pngs].map((icon) => ({
			...icon,
			url: URL.createObjectURL(icon.blob)
		}));
	}

	$effect(() => {
		const { source, text, background, foreground, transparent, shape } = settings;
		const look = {
			image: source === 'image' ? image : null,
			text: text.trim(),
			background,
			foreground,
			transparent,
			shape
		};
		let stale = false;
		let made: Icon[] = [];
		const revoke = (list: Icon[]) => list.forEach((icon) => URL.revokeObjectURL(icon.url));
		icons = [];
		if (source === 'image' ? look.image : look.text) {
			generate(look).then(
				(next) => {
					if (stale) return revoke(next);
					made = next;
					icons = next;
				},
				(e: Error) => !stale && (error = e.message)
			);
		}
		return () => {
			stale = true;
			revoke(made);
		};
	});

	function choose(file: File | undefined) {
		if (file?.type.startsWith('image/')) settings.file = file;
	}

	function downloadAll() {
		for (const icon of icons) downloadBlob(icon.blob, icon.name);
		downloadBlob(new Blob([manifest], { type: 'application/manifest+json' }), 'site.webmanifest');
	}
</script>

<Seo {title} {description} path="/tools/favicon-generator" />

<section class="flex min-h-full w-full flex-col gap-6 px-4 py-10 sm:px-6">
	<h1 class="sr-only">Favicon Generator</h1>

	<div class="flex flex-wrap items-center gap-4">
		<SegmentedControl label="Source" options={SOURCES} bind:value={settings.source} />

		{#if settings.source === 'text'}
			<input
				aria-label="Letters or emoji"
				bind:value={settings.text}
				maxlength="8"
				placeholder="A"
				class="h-9 w-24 rounded-none border border-border bg-bg-alt px-3 text-center text-sm text-fg focus:border-accent focus:outline-none"
			/>
			<label class="flex items-center gap-2 text-xs text-fg-muted">
				<input
					type="color"
					bind:value={settings.foreground}
					class="h-9 w-9 cursor-pointer border border-border bg-transparent p-0"
				/>
				Text color
			</label>
		{:else}
			<ToolButton onclick={() => fileInputEl?.click()}>
				<Upload class="h-3.5 w-3.5" />
				Choose image
			</ToolButton>
			<span class="text-xs break-all text-fg-muted">{settings.file?.name ?? 'No image yet'}</span>
			<input
				bind:this={fileInputEl}
				onchange={(e) => choose(e.currentTarget.files?.[0])}
				type="file"
				accept="image/*"
				class="hidden"
			/>
		{/if}

		<label class="flex items-center gap-2 text-xs text-fg-muted">
			<input
				type="color"
				bind:value={settings.background}
				disabled={settings.transparent}
				class="h-9 w-9 cursor-pointer border border-border bg-transparent p-0 disabled:opacity-40"
			/>
			Background
		</label>
		<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
			<input type="checkbox" bind:checked={settings.transparent} class="accent-accent" />
			Transparent
		</label>

		<SegmentedControl label="Shape" options={SHAPES} bind:value={settings.shape} />
	</div>

	{#if error}
		<p role="alert" class="flex items-start gap-1.5 text-xs text-red-400">
			<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
			{error}
		</p>
	{/if}

	<div>
		<div class="flex items-center justify-between gap-2">
			<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">Icons</h2>
			<ToolButton onclick={downloadAll} disabled={!icons.length}>
				<Download class="h-3.5 w-3.5" />
				Download all
			</ToolButton>
		</div>
		{#if icons.length}
			<div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
				{#each icons as icon (icon.name)}
					<div class="flex min-w-0 flex-col items-center gap-2 border border-border bg-bg-alt p-3">
						<div class="flex h-28 items-center justify-center">
							<img
								src={icon.url}
								alt={icon.name}
								width={Math.min(icon.size, 112)}
								height={Math.min(icon.size, 112)}
							/>
						</div>
						<p class="text-center font-mono text-xs break-all text-fg-muted">{icon.name}</p>
						<ToolButton
							onclick={() => downloadBlob(icon.blob, icon.name)}
							aria-label={`Download ${icon.name}`}
						>
							<Download class="h-3.5 w-3.5" />
							Download
						</ToolButton>
					</div>
				{/each}
			</div>
		{:else}
			<div
				class="mt-2 flex min-h-48 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
			>
				{settings.source === 'text' ? 'Type a letter or emoji' : 'Choose an image'} to generate icons.
			</div>
		{/if}
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		{#each [{ label: 'HTML tags', value: snippet }, { label: 'site.webmanifest', value: manifest }] as block (block.label)}
			<div class="min-w-0">
				<div class="flex items-center justify-between gap-2">
					<h2 class="font-mono text-xs tracking-wide text-fg-muted uppercase">{block.label}</h2>
					<CopyButton text={block.value} label={`Copy ${block.label}`} />
				</div>
				<pre
					class="mt-2 overflow-x-auto border border-border bg-bg-alt p-4 font-mono text-xs text-fg">{block.value}</pre>
			</div>
		{/each}
	</div>
</section>
