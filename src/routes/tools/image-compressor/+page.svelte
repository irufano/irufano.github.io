<script lang="ts">
	import Select from '#lib/components/Select.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Image Compressor - Tools - irufano';
	const description =
		'Compress, resize, and convert images to JPEG, WebP, or PNG in your browser, without uploading them.';

	import Upload from '@lucide/svelte/icons/upload';
	import Download from '@lucide/svelte/icons/download';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import {
		imageCompressorState as settings,
		IMAGE_COMPRESSOR_FORMATS
	} from '#lib/state/image-compressor.svelte.ts';
	import { canvasToBlob, downloadBlob, loadImage } from '#lib/utils/image.ts';

	type Result = { blob: Blob; url: string; width: number; height: number; ext: string };

	let source = $state.raw<HTMLImageElement | null>(null);
	let result = $state.raw<Result | null>(null);
	let error = $state('');
	let dragOver = $state(false);
	let fileInputEl = $state<HTMLInputElement>();

	let originalUrl = $state('');

	$effect(() => {
		if (!settings.file) return;
		const url = URL.createObjectURL(settings.file);
		originalUrl = url;
		return () => {
			URL.revokeObjectURL(url);
			originalUrl = '';
		};
	});

	$effect(() => {
		const file = settings.file;
		let stale = false;
		source = null;
		error = '';
		if (file) {
			loadImage(file).then(
				(image) => !stale && (source = image),
				(e: Error) => !stale && (error = e.message)
			);
		}
		return () => (stale = true);
	});

	async function compress(
		image: HTMLImageElement,
		type: string,
		quality: number,
		maxSide: number
	): Promise<Result> {
		const { naturalWidth, naturalHeight } = image;
		if (!naturalWidth || !naturalHeight) throw new Error('This image has no pixel size.');
		const longest = Math.max(naturalWidth, naturalHeight);
		const scale = maxSide > 0 ? Math.min(1, maxSide / longest) : 1;
		const canvas = document.createElement('canvas');
		canvas.width = Math.max(1, Math.round(naturalWidth * scale));
		canvas.height = Math.max(1, Math.round(naturalHeight * scale));
		const context = canvas.getContext('2d')!;
		// JPEG has no transparency; without this, transparent areas turn black.
		if (type === 'image/jpeg') {
			context.fillStyle = '#ffffff';
			context.fillRect(0, 0, canvas.width, canvas.height);
		}
		context.imageSmoothingQuality = 'high';
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		const blob = await canvasToBlob(canvas, type, quality / 100);
		const ext = IMAGE_COMPRESSOR_FORMATS.find((format) => format.value === type)!.ext;
		return { blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height, ext };
	}

	$effect(() => {
		const image = source;
		const { type, quality, maxSide } = settings;
		let stale = false;
		let url = '';
		result = null;
		if (image) {
			error = '';
			// A short wait, so dragging the quality slider doesn't encode every step.
			const timer = setTimeout(() => {
				compress(image, type, quality, maxSide).then(
					(next) => {
						if (stale) return URL.revokeObjectURL(next.url);
						url = next.url;
						result = next;
					},
					(e: Error) => !stale && (error = e.message)
				);
			}, 150);
			return () => {
				stale = true;
				clearTimeout(timer);
				if (url) URL.revokeObjectURL(url);
			};
		}
	});

	function choose(file: File | undefined) {
		if (file?.type.startsWith('image/')) settings.file = file;
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragOver = false;
		choose(e.dataTransfer?.files[0]);
	}

	function clear() {
		settings.file = null;
		if (fileInputEl) fileInputEl.value = '';
	}

	function download() {
		if (!result || !settings.file) return;
		const name = settings.file.name.replace(/\.[^.]+$/, '');
		downloadBlob(result.blob, `${name}-compressed.${result.ext}`);
	}

	function formatBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
	}

	const change = $derived(
		result && settings.file
			? Math.round((result.blob.size / settings.file.size - 1) * 100)
			: null
	);
</script>

<Seo {title} {description} path="/tools/image-compressor" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Image Compressor</h1>

	<div class="flex flex-wrap items-end gap-4">
		<label class="flex flex-col gap-2 font-mono text-xs tracking-wide text-fg-muted uppercase">
			Format
			<Select
				bind:value={settings.type}
				class="block h-9 w-full rounded-none border border-border bg-bg-alt pl-2 text-sm text-fg focus:border-accent focus:outline-none"
			>
				{#each IMAGE_COMPRESSOR_FORMATS as format (format.value)}
					<option value={format.value}>{format.label}</option>
				{/each}
			</Select>
		</label>
		<label class="flex flex-col gap-2 font-mono text-xs tracking-wide text-fg-muted uppercase">
			Quality: {settings.type === 'image/png' ? 'lossless' : `${settings.quality}%`}
			<input
				type="range"
				min="1"
				max="100"
				bind:value={settings.quality}
				disabled={settings.type === 'image/png'}
				class="h-9 w-48 cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-40"
			/>
		</label>
		<label class="flex flex-col gap-2 font-mono text-xs tracking-wide text-fg-muted uppercase">
			Max side (px)
			<input
				type="number"
				min="0"
				value={settings.maxSide || ''}
				oninput={(e) => (settings.maxSide = Number(e.currentTarget.value) || 0)}
				placeholder="Original"
				class="h-9 w-32 rounded-none border border-border bg-bg-alt px-3 text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
		</label>
	</div>

	{#if error}
		<p role="alert" class="mt-3 flex items-start gap-1.5 text-xs text-red-400">
			<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
			{error}
		</p>
	{/if}

	<div class="mt-6 grid flex-1 gap-6 lg:grid-cols-2">
		<div class="flex flex-col">
			<div class="flex min-h-8 items-center justify-between gap-2">
				<p class="font-mono text-xs text-fg-muted">
					<span class="tracking-wide uppercase">Original</span>
					{#if source && settings.file}
						&middot; {source.naturalWidth}×{source.naturalHeight} &middot;
						<span class="font-bold text-accent">{formatBytes(settings.file.size)}</span>
					{/if}
				</p>
				{#if settings.file}
					<ToolButton onclick={clear}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				{/if}
			</div>
			<div class="relative mt-2 min-h-64 flex-1">
				<button
					type="button"
					onclick={() => fileInputEl?.click()}
					ondragover={(e) => {
						e.preventDefault();
						dragOver = true;
					}}
					ondragleave={() => (dragOver = false)}
					ondrop={onDrop}
					class={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed p-4 transition ${
						dragOver ? 'border-accent bg-accent/5' : 'border-border bg-bg-alt hover:border-accent/50'
					}`}
				>
					{#if originalUrl}
						<img src={originalUrl} alt={settings.file?.name} class="min-h-0 max-w-full flex-1 object-contain" />
					{:else}
						<Upload class="h-6 w-6 text-fg-muted" />
					{/if}
					<span class="text-sm break-all text-fg-muted">
						{settings.file?.name ?? 'Drop an image here or click to browse'}
					</span>
				</button>
			</div>
			<input
				bind:this={fileInputEl}
				onchange={(e) => choose(e.currentTarget.files?.[0])}
				type="file"
				accept="image/*"
				class="hidden"
			/>
		</div>

		<div class="flex flex-col">
			<div class="flex min-h-8 items-center justify-between gap-2">
				<p class="font-mono text-xs text-fg-muted" role="status">
					<span class="tracking-wide uppercase">Result</span>
					{#if result && change !== null}
						&middot; {result.width}×{result.height} &middot;
						<span class="font-bold text-accent">{formatBytes(result.blob.size)}</span>
						<span class={change > 0 ? 'text-red-400' : ''}>({change > 0 ? '+' : ''}{change}%)</span>
					{/if}
				</p>
				<ToolButton onclick={download} disabled={!result}>
					<Download class="h-3.5 w-3.5" />
					Download
				</ToolButton>
			</div>
			<div class="relative mt-2 min-h-64 flex-1">
				<div
					class="absolute inset-0 flex items-center justify-center border border-border bg-bg-alt p-4"
				>
					{#if result}
						<img src={result.url} alt="Compressed result" class="max-h-full max-w-full object-contain" />
					{:else}
						<p class="text-sm text-fg-muted">
							{settings.file && !error ? 'Compressing...' : 'The compressed image will appear here.'}
						</p>
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>
