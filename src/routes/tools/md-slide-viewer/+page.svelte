<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';

	const title = 'MD Slide Viewer - Tools - irufano';
	const description =
		'Write Markdown slides separated by ---, then present them as a live slideshow with fullscreen presenting and keyboard navigation.';

	import { tick } from 'svelte';
	import Copy from 'lucide-svelte/icons/copy';
	import Check from 'lucide-svelte/icons/check';
	import Trash2 from 'lucide-svelte/icons/trash-2';
	import Clipboard from 'lucide-svelte/icons/clipboard';
	import Wand2 from 'lucide-svelte/icons/wand-2';
	import Download from 'lucide-svelte/icons/download';
	import Presentation from 'lucide-svelte/icons/presentation';
	import Timer from 'lucide-svelte/icons/timer';
	import BookOpen from 'lucide-svelte/icons/book-open';
	import ChevronLeft from 'lucide-svelte/icons/chevron-left';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import X from 'lucide-svelte/icons/x';
	import type { PageData } from './$types';
	import {
		slideViewerState,
		SLIDE_EXAMPLE,
		SLIDE_THEMES,
		splitSlides,
		saveSlideViewerState,
		type SlideTheme,
		type ViewMode
	} from '$lib/state/slide-viewer.svelte';
	import { countdown, formatDurationLabel } from '$lib/state/countdown-timer.svelte';
	import CountdownOverlay from '$lib/components/countdown/CountdownOverlay.svelte';
	import CountdownSettings from '$lib/components/countdown/CountdownSettings.svelte';
	import { renderMarkdown } from '$lib/markdown';
	import { renderMermaidBlocks } from '$lib/client/mermaid';
	import { getThemeMeta } from '$lib/theme.svelte';
	import { formatDate } from '$lib/utils/date';
	import '$lib/styles/post-content.css';

	let { data }: { data: PageData } = $props();

	const INDENT = '  ';

	let code = $state(slideViewerState.code);
	let viewMode = $state<ViewMode>(slideViewerState.viewMode);
	let currentSlide = $state(slideViewerState.currentSlide);
	let slideTheme = $state(slideViewerState.theme);
	let themeMenuOpen = $state(false);
	let themeMenuEl: HTMLDetailsElement | undefined = $state();
	let copied = $state(false);
	let renderedHtml = $state('');
	let renderError = $state<string | null>(null);
	let previewEl: HTMLElement | undefined = $state();
	let present = $state(false);
	let settingsOpen = $state(false);
	let blogPickerOpen = $state(false);
	let blogPickerLoadingSlug = $state<string | null>(null);
	let blogPickerError = $state<string | null>(null);
	let blogSearchQuery = $state('');
	let blogPage = $state(0);
	const BLOG_PAGE_SIZE = 6;
	let counting = $state(false);

	const slides = $derived(splitSlides(code));
	const activeTheme = $derived(
		SLIDE_THEMES.find((t) => t.id === slideTheme) ?? SLIDE_THEMES[0]
	);
	$effect(() => {
		slideViewerState.code = code;
		slideViewerState.viewMode = viewMode;
		slideViewerState.theme = slideTheme;
		saveSlideViewerState();
	});

	// keep currentSlide in range whenever the slide count changes
	$effect(() => {
		const total = slides.length;
		if (currentSlide > total - 1) currentSlide = total - 1;
		if (currentSlide < 0) currentSlide = 0;
		slideViewerState.currentSlide = currentSlide;
		saveSlideViewerState();
	});

	// data.posts filtered by the picker's search query (matches title or
	// category), still newest-first as returned by getAllPosts()
	const filteredBlogPosts = $derived.by(() => {
		const query = blogSearchQuery.trim().toLowerCase();
		if (!query) return data.posts;
		return data.posts.filter(
			(post) =>
				post.title.toLowerCase().includes(query) || post.category.toLowerCase().includes(query)
		);
	});

	const blogTotalPages = $derived(
		Math.max(1, Math.ceil(filteredBlogPosts.length / BLOG_PAGE_SIZE))
	);
	// clamps without writing to blogPage itself, so a stale page from a
	// narrower search doesn't get "stuck" once results widen again
	const blogCurrentPage = $derived(Math.min(blogPage, blogTotalPages - 1));

	// current page's posts, grouped by category in the order they appear
	const postsByCategory = $derived.by(() => {
		const start = blogCurrentPage * BLOG_PAGE_SIZE;
		const pagePosts = filteredBlogPosts.slice(start, start + BLOG_PAGE_SIZE);

		const groups = new Map<string, PageData['posts']>();
		for (const post of pagePosts) {
			const existing = groups.get(post.category);
			if (existing) existing.push(post);
			else groups.set(post.category, [post]);
		}
		return [...groups.entries()];
	});

	const stats = $derived.by(() => {
		const characters = code.length;
		const words = code.trim() ? code.trim().split(/\s+/).length : 0;
		return { slides: slides.length, words, characters };
	});

	// Debounce rendering of the current slide so the preview doesn't re-parse on every keystroke.
	let renderToken = 0;
	let renderedSlide = 0;
	$effect(() => {
		const index = currentSlide;
		const source = slides[index] ?? '';
		const timer = setTimeout(async () => {
			const token = ++renderToken;
			try {
				const result = await renderMarkdown(source);
				if (token !== renderToken) return;
				renderedHtml = result.html;
				renderError = null;
				// The scroll container is reused across slides, so start a new slide
				// at the top - but leave the position alone while the same one is edited.
				if (index !== renderedSlide) {
					renderedSlide = index;
					await tick();
					previewEl?.scrollTo(0, 0);
				}
			} catch (err) {
				if (token !== renderToken) return;
				renderError = err instanceof Error ? err.message : 'Failed to render slide.';
			}
		}, 200);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		void renderedHtml;
		// also re-render mermaid diagrams whenever the color theme group flips
		const group = getThemeMeta().group;
		void group;
		if (!previewEl) return;
		tick().then(() => {
			if (previewEl) renderMermaidBlocks(previewEl);
		});
	});

	function handlePreviewClick(event: MouseEvent) {
		const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('.copy-code-btn');
		if (!btn) return;
		const codeEl = btn.closest('.code-block')?.querySelector('code');
		if (!codeEl) return;
		navigator.clipboard.writeText(codeEl.textContent ?? '').then(() => {
			btn.dataset.copied = 'true';
			setTimeout(() => {
				delete btn.dataset.copied;
			}, 1500);
		});
	}

	$effect(() => {
		if (!previewEl) return;
		previewEl.addEventListener('click', handlePreviewClick);
		return () => previewEl?.removeEventListener('click', handlePreviewClick);
	});

	function goPrev() {
		if (currentSlide > 0) currentSlide -= 1;
	}

	function goNext() {
		if (currentSlide < slides.length - 1) currentSlide += 1;
	}

	function goTo(index: number) {
		currentSlide = index;
	}

	async function copyCode() {
		if (!code) return;
		await navigator.clipboard.writeText(code);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}

	async function pasteCode() {
		try {
			code = await navigator.clipboard.readText();
			currentSlide = 0;
		} catch {
			// clipboard read denied or unavailable - ignore
		}
	}

	function newFromScratch() {
		code = SLIDE_EXAMPLE;
		currentSlide = 0;
	}

	function clearCode() {
		code = '';
		currentSlide = 0;
	}

	function downloadCode() {
		if (!code) return;
		const blob = new Blob([code], { type: 'text/markdown' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'slides.md';
		a.click();
		URL.revokeObjectURL(url);
	}

	function openPresent() {
		if (countdown.countdownEnabled) {
			counting = true;
		} else {
			present = true;
		}
	}

	function cancelCountdown() {
		counting = false;
	}

	function skipCountdown() {
		counting = false;
		present = true;
	}

	function closePresent() {
		present = false;
	}

	function openSettings() {
		settingsOpen = true;
	}

	function closeSettings() {
		settingsOpen = false;
	}

	function openBlogPicker() {
		blogPickerError = null;
		blogSearchQuery = '';
		blogPage = 0;
		blogPickerOpen = true;
	}

	function closeBlogPicker() {
		blogPickerOpen = false;
	}

	// jump back to the first page whenever the search narrows/widens the results
	$effect(() => {
		void blogSearchQuery;
		blogPage = 0;
	});

	async function loadFromBlogPost(post: PageData['posts'][number]) {
		blogPickerError = null;
		blogPickerLoadingSlug = post.slug;
		try {
			const res = await fetch(`/posts-raw/${post.categorySlug}/${post.slug}`);
			if (!res.ok) throw new Error(`Request failed (${res.status})`);
			code = await res.text();
			currentSlide = 0;
			blogPickerOpen = false;
		} catch {
			blogPickerError = 'Could not load that post. Please try again.';
		} finally {
			blogPickerLoadingSlug = null;
		}
	}

	function onWindowKeydown(e: KeyboardEvent) {
		if (themeMenuOpen && e.key === 'Escape') {
			themeMenuOpen = false;
			return;
		}
		if (settingsOpen) {
			if (e.key === 'Escape') closeSettings();
			return;
		}
		if (blogPickerOpen) {
			if (e.key === 'Escape') closeBlogPicker();
			return;
		}
		// the countdown overlay handles its own keys
		if (counting) return;
		if (!present) return;
		if (e.key === 'Escape') {
			closePresent();
		} else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
			e.preventDefault();
			goNext();
		} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
			e.preventDefault();
			goPrev();
		}
	}

	$effect(() => {
		if (!present && !counting && !settingsOpen && !blogPickerOpen) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previousOverflow;
		};
	});

	async function handleInputKeydown(e: KeyboardEvent) {
		if (e.key !== 'Tab') return;
		e.preventDefault();

		const textarea = e.currentTarget as HTMLTextAreaElement;
		const { selectionStart: start, selectionEnd: end, value } = textarea;

		if (start === end && !e.shiftKey) {
			code = value.slice(0, start) + INDENT + value.slice(end);
			await tick();
			textarea.selectionStart = textarea.selectionEnd = start + INDENT.length;
			return;
		}

		const lineStart = value.lastIndexOf('\n', start - 1) + 1;
		const nextNewline = value.indexOf('\n', end - 1);
		const lineEnd = nextNewline === -1 ? value.length : nextNewline;
		const lines = value.slice(lineStart, lineEnd).split('\n');

		const newLines = e.shiftKey
			? lines.map((line) => {
					if (line.startsWith(INDENT)) return line.slice(INDENT.length);
					return line.replace(/^[ \t]/, '');
				})
			: lines.map((line) => INDENT + line);

		const newBlock = newLines.join('\n');
		code = value.slice(0, lineStart) + newBlock + value.slice(lineEnd);

		await tick();
		textarea.selectionStart = lineStart;
		textarea.selectionEnd = lineStart + newBlock.length;
	}

	// The "Default" theme intentionally emits no overrides, so the slide
	// surface falls back to the site's own ambient --color-* variables.
	function slideThemeStyle(theme: SlideTheme): string {
		if (theme.id === 'default') return '';
		return (
			`--slide-surface-bg:${theme.surfaceBackground}; ` +
			`--slide-bg:${theme.bg}; ` +
			`--slide-fg:${theme.fg}; ` +
			`--slide-heading:${theme.heading}; ` +
			`--slide-accent:${theme.accent}; ` +
			`--slide-font:${theme.font};`
		);
	}

	function slideLabel(slide: string, index: number): string {
		const firstLine = slide
			.split('\n')
			.map((l) => l.trim())
			.find((l) => l.length > 0);
		if (!firstLine) return `Slide ${index + 1}`;
		const stripped = firstLine.replace(/^#+\s*/, '').replace(/[*_`]/g, '');
		return stripped || `Slide ${index + 1}`;
	}

</script>

<Seo {title} {description} path="/tools/md-slide-viewer" />

<svelte:window
	onkeydown={onWindowKeydown}
	onclick={(e) => {
		if (!themeMenuEl?.contains(e.target as Node)) themeMenuOpen = false;
	}}
/>

{#snippet themeSwatches(selectedId: string, onSelect: (id: string) => void)}
	<div class="flex flex-wrap items-center gap-1">
		{#each SLIDE_THEMES as t (t.id)}
			<button
				onclick={() => onSelect(t.id)}
				title={t.label}
				aria-pressed={selectedId === t.id}
				style={`background:${t.surfaceBackground}; border-bottom-color:${t.accent};`}
				class={`h-6 w-6 cursor-pointer border border-b-[3px] transition ${
					selectedId === t.id
						? 'border-accent outline-2 outline-offset-1 outline-accent'
						: 'border-border hover:border-accent/50'
				}`}
			></button>
		{/each}
	</div>
{/snippet}

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">MD Slide Viewer</h1>

	<!-- Options -->
	<div class="flex flex-wrap items-center gap-4">
		<div class="inline-flex rounded-none border border-border">
			<button
				onclick={() => (viewMode = 'code')}
				class={`cursor-pointer px-3 py-1.5 text-xs font-mono uppercase tracking-wide transition ${
					viewMode === 'code' ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
				}`}
			>
				Code
			</button>
			<button
				onclick={() => (viewMode = 'split')}
				class={`cursor-pointer border-l border-border px-3 py-1.5 text-xs font-mono uppercase tracking-wide transition ${
					viewMode === 'split' ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
				}`}
			>
				Split
			</button>
			<button
				onclick={() => (viewMode = 'preview')}
				class={`cursor-pointer border-l border-border px-3 py-1.5 text-xs font-mono uppercase tracking-wide transition ${
					viewMode === 'preview' ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
				}`}
			>
				Preview
			</button>
		</div>

		<div class="ml-auto flex flex-wrap items-center gap-1">
			<details class="relative" bind:this={themeMenuEl} bind:open={themeMenuOpen}>
				<summary
					class="flex cursor-pointer list-none items-center gap-1.5 border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg [&::-webkit-details-marker]:hidden"
				>
					<span
						aria-hidden="true"
						class="h-3.5 w-3.5 border border-b-[3px] border-border"
						style={`background:${activeTheme.surfaceBackground}; border-bottom-color:${activeTheme.accent};`}
					></span>
					Theme
					<ChevronDown class="h-3.5 w-3.5" />
				</summary>
				<div class="absolute right-0 top-full z-20 mt-1 w-40 border border-border bg-bg p-2">
					{@render themeSwatches(slideTheme, (id) => {
						slideTheme = id;
						themeMenuOpen = false;
					})}
				</div>
			</details>
			<button
				onclick={openSettings}
				title="Countdown settings"
				class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg"
			>
				<Timer class="h-3.5 w-3.5" />
				Countdown
			</button>
			<button
				onclick={openPresent}
				disabled={!code}
				title={countdown.countdownEnabled
					? `Present (${formatDurationLabel(countdown.countdownSeconds)} countdown first)`
					: 'Present'}
				class="flex cursor-pointer items-center gap-1.5 border border-accent/50 px-2.5 py-1.5 text-xs text-accent transition hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-accent"
			>
				<Presentation class="h-3.5 w-3.5" />
				Present
			</button>
		</div>
	</div>

	<div class={`mt-6 grid flex-1 gap-6 ${viewMode === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
		<!-- Editor -->
		{#if viewMode !== 'preview'}
			<div class="grid grid-rows-[auto_1fr]">
				<div class="flex min-h-6 flex-wrap items-center justify-between gap-2">
					<div class="flex flex-wrap items-baseline gap-x-3">
						<label for="slide-input" class="font-mono text-xs uppercase tracking-wide text-fg-muted">
							Markdown
						</label>
						<p class="font-mono text-xs text-fg-muted">
							<span class="font-bold text-accent">{stats.slides}</span>
							{stats.slides === 1 ? 'slide' : 'slides'} &middot;
							<span class="font-bold text-accent">{stats.words}</span>
							{stats.words === 1 ? 'word' : 'words'} &middot;
							<span class="font-bold text-accent">{stats.characters}</span>
							{stats.characters === 1 ? 'char' : 'chars'}
						</p>
					</div>
					<div class="flex items-center gap-1">
						<button
							onclick={newFromScratch}
							title="New"
							aria-label="New"
							class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg"
						>
							<Wand2 class="h-3.5 w-3.5" />
						</button>
						<button
							onclick={pasteCode}
							title="Paste"
							aria-label="Paste"
							class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg"
						>
							<Clipboard class="h-3.5 w-3.5" />
						</button>
						{#if data.posts.length > 0}
							<button
								onclick={openBlogPicker}
								title="Load Markdown from a blog post"
								aria-label="From Blog"
								class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg"
							>
								<BookOpen class="h-3.5 w-3.5" />
							</button>
						{/if}
						<button
							onclick={copyCode}
							title="Copy"
							aria-label="Copy"
							disabled={!code}
							class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted"
						>
							{#if copied}
								<Check class="h-3.5 w-3.5 text-accent" />
							{:else}
								<Copy class="h-3.5 w-3.5" />
							{/if}
						</button>
						<button
							onclick={downloadCode}
							title="Download"
							aria-label="Download"
							disabled={!code}
							class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted"
						>
							<Download class="h-3.5 w-3.5" />
						</button>
						<button
							onclick={clearCode}
							title="Clear"
							aria-label="Clear"
							disabled={!code}
							class="cursor-pointer rounded-none border border-border p-1 text-fg-muted transition hover:border-red-400/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted"
						>
							<Trash2 class="h-3.5 w-3.5" />
						</button>
					</div>
				</div>
				<textarea
					id="slide-input"
					bind:value={code}
					onkeydown={handleInputKeydown}
					placeholder="Type or paste your slides here. Separate slides with a --- line."
					spellcheck="false"
					class="mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
				></textarea>
			</div>
		{/if}

		<!-- Preview -->
		{#if viewMode !== 'code' && !present}
			<div class="min-w-0">
				<div class="flex items-center justify-between">
					<p class="font-mono text-xs uppercase tracking-wide text-fg-muted">Preview</p>
					<div class="flex items-center gap-2">
						<button
							onclick={goPrev}
							disabled={currentSlide === 0}
							aria-label="Previous slide"
							class="cursor-pointer border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
						>
							<ChevronLeft class="h-3.5 w-3.5" />
						</button>
						<span class="font-mono text-xs text-fg-muted">
							{slides.length ? currentSlide + 1 : 0} / {slides.length}
						</span>
						<button
							onclick={goNext}
							disabled={currentSlide === slides.length - 1}
							aria-label="Next slide"
							class="cursor-pointer border border-border p-1 text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
						>
							<ChevronRight class="h-3.5 w-3.5" />
						</button>
					</div>
				</div>

				<div
					bind:this={previewEl}
					style={slideThemeStyle(activeTheme)}
					data-slide-layout={activeTheme.layout}
					class="slide-inline slide-surface prose mt-2 w-full overflow-y-auto border border-border p-6 transition-all sm:p-8"
				>
					{#if renderError}
						<p class="not-prose text-sm text-red-400">{renderError}</p>
					{:else if slides[currentSlide]}
						{@html renderedHtml}
					{:else}
						<p class="not-prose text-sm text-fg-muted">Nothing to preview yet.</p>
					{/if}
				</div>

				{#if slides.length > 1}
					<div class="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
						{#each slides as slide, i (i)}
							<button
								onclick={() => goTo(i)}
								title={slideLabel(slide, i)}
								aria-current={i === currentSlide}
								class={`shrink-0 cursor-pointer border px-2.5 py-1 font-mono text-xs transition ${
									i === currentSlide
										? 'border-accent bg-accent text-bg'
										: 'border-border text-fg-muted hover:border-accent/50 hover:text-fg'
								}`}
							>
								{i + 1}
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<!-- Present mode -->
{#if present}
	<div class="fixed inset-0 z-100">
		<div
			bind:this={previewEl}
			style={slideThemeStyle(activeTheme)}
			data-slide-layout={activeTheme.layout}
			class="slide-present slide-surface prose h-full w-full max-w-none overflow-y-auto p-8 sm:p-16"
		>
			{#if renderError}
				<p class="not-prose text-sm text-red-400">{renderError}</p>
			{:else if slides[currentSlide]}
				{@html renderedHtml}
			{:else}
				<p class="not-prose text-sm text-fg-muted">Nothing to present yet.</p>
			{/if}
		</div>

		<!-- top edge: hovering here reveals the slide counter + close button -->
		<div
			class="group/top absolute inset-x-0 top-0 flex h-16 items-start justify-between p-3 sm:h-20 sm:p-4"
		>
			<p
				class="pointer-events-none bg-bg/80 px-2 py-1 font-mono text-xs text-fg-muted opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/top:opacity-100"
			>
				Slide {slides.length ? currentSlide + 1 : 0} / {slides.length}
			</p>
			<button
				onclick={closePresent}
				title="Close (Esc)"
				class="cursor-pointer border border-border bg-bg/80 p-1.5 text-fg-muted opacity-0 backdrop-blur-sm transition duration-200 hover:border-accent/50 hover:text-fg group-hover/top:opacity-100"
			>
				<X class="h-4 w-4" />
			</button>
		</div>

		<!-- left edge: hovering here reveals only the previous-slide button.
		     Starts below the top zone so the two never overlap and fight
		     over which one is hovered in the corner. -->
		<div
			class="group/left absolute top-16 bottom-0 left-0 flex w-16 items-center pl-2 sm:top-20 sm:w-24 sm:pl-4"
		>
			<button
				onclick={goPrev}
				disabled={currentSlide === 0}
				aria-label="Previous slide"
				class="cursor-pointer border border-border bg-bg-alt/80 p-2 text-fg-muted opacity-0 backdrop-blur-sm transition duration-200 hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed group-hover/left:opacity-100 disabled:group-hover/left:opacity-30"
			>
				<ChevronLeft class="h-5 w-5" />
			</button>
		</div>

		<!-- right edge: hovering here reveals only the next-slide button.
		     Same top-16/sm:top-20 offset as the left zone, for the same reason. -->
		<div
			class="group/right absolute top-16 right-0 bottom-0 flex w-16 items-center justify-end pr-2 sm:top-20 sm:w-24 sm:pr-4"
		>
			<button
				onclick={goNext}
				disabled={currentSlide === slides.length - 1}
				aria-label="Next slide"
				class="cursor-pointer border border-border bg-bg-alt/80 p-2 text-fg-muted opacity-0 backdrop-blur-sm transition duration-200 hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed group-hover/right:opacity-100 disabled:group-hover/right:opacity-30"
			>
				<ChevronRight class="h-5 w-5" />
			</button>
		</div>
	</div>
{/if}

<!-- Countdown, shown before Present mode when enabled in Countdown settings -->
{#if counting}
	<CountdownOverlay ondone={skipCountdown} oncancel={cancelCountdown} />
{/if}

{#if settingsOpen}
	<CountdownSettings onclose={closeSettings} />
{/if}

<!-- Blog post picker: loads a post's raw Markdown as an alternative source to typing/pasting -->
{#if blogPickerOpen}
	<div
		class="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
	>
		<div
			class="flex h-128 max-h-[85vh] w-full max-w-md flex-col border border-accent bg-bg-alt text-fg shadow-2xl"
			role="dialog"
			aria-modal="true"
			aria-label="Load from blog post"
		>
			<div class="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
				<div class="flex items-center gap-2">
					<BookOpen class="h-4 w-4 text-accent" />
					<span class="font-mono text-xs uppercase tracking-wide text-fg-muted">
						Load from blog post
					</span>
				</div>
				<button
					onclick={closeBlogPicker}
					class="cursor-pointer text-fg-muted transition hover:text-fg"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="shrink-0 border-b border-border p-4">
				<input
					type="search"
					bind:value={blogSearchQuery}
					placeholder="Search posts…"
					aria-label="Search blog posts"
					class="w-full border border-border bg-bg px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
				/>
				<p class="mt-2 font-mono text-[0.65rem] text-fg-muted">
					Replaces the current Markdown with the raw content of the selected post. Add
					<code>---</code> lines to split it into slides.
				</p>
			</div>

			<div class="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
				{#if blogPickerError}
					<p class="font-mono text-xs text-red-400">{blogPickerError}</p>
				{/if}
				{#if postsByCategory.length === 0}
					<p class="font-mono text-xs text-fg-muted">No posts match "{blogSearchQuery}".</p>
				{/if}
				{#each postsByCategory as [category, posts] (category)}
					<div>
						<p class="font-mono text-[0.65rem] uppercase tracking-wide text-fg-muted">
							{category}
						</p>
						<div class="mt-2 space-y-1">
							{#each posts as post (post.slug)}
								<button
									onclick={() => loadFromBlogPost(post)}
									disabled={blogPickerLoadingSlug !== null}
									class="flex w-full cursor-pointer items-center justify-between gap-3 border border-border px-3 py-2 text-left transition hover:border-accent/50 disabled:cursor-not-allowed disabled:opacity-60"
								>
									<span class="truncate text-sm text-fg">{post.title}</span>
									<span class="shrink-0 font-mono text-[0.65rem] text-fg-muted">
										{blogPickerLoadingSlug === post.slug ? 'Loading…' : formatDate(post.date)}
									</span>
								</button>
							{/each}
						</div>
					</div>
				{/each}
			</div>

			<div class="flex shrink-0 items-center justify-between border-t border-border px-4 py-3">
				<button
					onclick={() => (blogPage = Math.max(0, blogCurrentPage - 1))}
					disabled={blogCurrentPage === 0}
					class="flex cursor-pointer items-center gap-1 font-mono text-xs uppercase tracking-wide text-fg-muted transition hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
				>
					<ChevronLeft class="h-3.5 w-3.5" />
					Prev
				</button>
				<span class="font-mono text-[0.65rem] text-fg-muted">
					Page {blogCurrentPage + 1} / {blogTotalPages}
				</span>
				<button
					onclick={() => (blogPage = Math.min(blogTotalPages - 1, blogCurrentPage + 1))}
					disabled={blogCurrentPage >= blogTotalPages - 1}
					class="flex cursor-pointer items-center gap-1 font-mono text-xs uppercase tracking-wide text-fg-muted transition hover:text-fg disabled:cursor-not-allowed disabled:opacity-30"
				>
					Next
					<ChevronRight class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.slide-inline {
		aspect-ratio: 16 / 9;
		font-size: 0.95rem;
	}

	.slide-present {
		font-size: clamp(1rem, 2.4vw, 1.75rem);
		display: flex;
		flex-direction: column;
		/* "safe" falls back to start-alignment once content overflows the
		   viewport - plain `center` splits the overflow evenly above and below,
		   but this container can only scroll to a non-negative offset, so the
		   portion pushed above the top edge became permanently unreachable. */
		justify-content: safe center;
	}
	/* Flex items shrink by default, and ones that clip their overflow (code
	   blocks, table wrappers) can shrink to a sliver on a tall slide. Keep
	   their natural height so the slide scrolls instead. */
	.slide-present > :global(*) {
		flex-shrink: 0;
	}

	/* Slide theme templates: "Default" sets none of the --slide-* custom
	   properties, so every value below falls back to the site's own ambient
	   --color-* tokens - the look is unchanged unless another theme is picked. */
	.slide-surface {
		background: var(--slide-surface-bg, var(--color-bg));
		color: var(--slide-fg, var(--color-fg));
		font-family: var(--slide-font, var(--font-sans));
	}

	.slide-surface.prose {
		--tw-prose-body: var(--slide-fg, var(--color-fg));
		--tw-prose-headings: var(--slide-heading, var(--slide-fg, var(--color-fg)));
		--tw-prose-bold: var(--slide-heading, var(--slide-fg, var(--color-fg)));
		--tw-prose-lead: var(--slide-fg, var(--color-fg));
		--tw-prose-links: var(--slide-accent, var(--color-accent));
		--tw-prose-bullets: var(--slide-fg, var(--color-fg));
		--tw-prose-counters: var(--slide-fg, var(--color-fg));
		--tw-prose-quotes: var(--slide-fg, var(--color-fg));
		--tw-prose-quote-borders: var(--slide-accent, var(--color-accent));
		--tw-prose-hr: var(--slide-accent, var(--color-accent));
		--tw-prose-captions: var(--slide-fg, var(--color-fg));
		--tw-prose-th-borders: color-mix(in srgb, var(--slide-fg, var(--color-fg)) 30%, transparent);
		--tw-prose-td-borders: color-mix(in srgb, var(--slide-fg, var(--color-fg)) 15%, transparent);
	}

	/* background only - border-left-color on callout variants (tip/warning/…)
	   is semantic and must keep winning, so we don't touch border color here */
	.slide-surface.prose :global(.callout) {
		background-color: color-mix(
			in srgb,
			var(--slide-bg, var(--color-bg)) 85%,
			var(--slide-fg, var(--color-fg)) 15%
		);
	}

	.slide-surface.prose :global(.table-wrapper) {
		border-color: color-mix(in srgb, var(--slide-fg, var(--color-fg)) 20%, transparent);
	}

	.slide-surface.prose :global(thead),
	.slide-surface.prose :global(tbody tr:nth-child(even)) {
		background-color: color-mix(
			in srgb,
			var(--slide-bg, var(--color-bg)) 88%,
			var(--slide-fg, var(--color-fg)) 12%
		);
	}

	/* ---------- text-layout templates ----------
	   Layered independently of color: a theme picks a `layout`, rendered here
	   as a `[data-slide-layout]` attribute, so color and layout mix freely. */

	.slide-surface[data-slide-layout='centered'] :global(:is(h1, h2, h3, h4, h5, h6, p, blockquote)) {
		text-align: center;
	}

	.slide-surface[data-slide-layout='poster'] :global(:is(h1, h2, h3)) {
		text-align: center;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 800;
	}
	.slide-surface[data-slide-layout='poster'] :global(p) {
		text-align: center;
	}

	.slide-surface[data-slide-layout='editorial'] :global(:is(h1, h2)) {
		padding-bottom: 0.25em;
		border-bottom: 2px solid var(--slide-accent, var(--color-accent));
	}
	.slide-surface[data-slide-layout='editorial'] :global(p) {
		line-height: 1.85;
	}

	.slide-surface[data-slide-layout='compact'] :global(:is(h1, h2, h3, h4)) {
		margin-top: 0.5em;
		margin-bottom: 0.35em;
	}
	.slide-surface[data-slide-layout='compact'] :global(:is(p, li)) {
		margin-top: 0.35em;
		margin-bottom: 0.35em;
		line-height: 1.35;
	}
</style>
