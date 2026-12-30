<!-- The full-screen timer, mounted for as long as it runs. -->
<script lang="ts">
	import './brutalism.css';
	import './soft.css';
	import SoftBackground from './SoftBackground.svelte';
	import { tick } from 'svelte';
	import { cubicInOut } from 'svelte/easing';
	import { fade, scale } from 'svelte/transition';
	import Music from 'lucide-svelte/icons/music';
	import X from 'lucide-svelte/icons/x';
	import CountdownHighlight from './CountdownHighlight.svelte';
	import {
		countdown,
		secondsToHMS,
		extractYouTubeId,
		extractYouTubeStart,
		oppositeCountdownPosition,
		parseHighlights,
		freePosition,
		freeHighlightPosition,
		highlightCells,
		COUNTDOWN_FONTS,
		themeAnimations,
		type CountdownPosition,
		type CountdownStyle
	} from '$lib/state/countdown-timer.svelte';

	let {
		ondone = () => {},
		oncancel = () => {},
		preview = false
	}: {
		/** The time ran out, or was skipped. */
		ondone?: () => void;
		oncancel?: () => void;
		/** A still picture of the settings: no ticking, no sound, no keys. */
		preview?: boolean;
	} = $props();

	/** Places an element in its row of its column; `order` stacks them on narrow screens. */
	function slot(position: CountdownPosition): string {
		const row = position.startsWith('top') ? 1 : position.startsWith('bottom') ? 3 : 2;
		const column = position.endsWith('left') ? 1 : position.endsWith('right') ? 3 : 2;
		const align = ['start', 'center', 'end'];
		return `--row:${row}; --align:${align[row - 1]}; --justify:${align[column - 1]}; order:${row * 3 + column};`;
	}

	const FINALE_SECONDS = 5;

	/** 1 left, 2 center, 3 right. */
	function columnOf(position: CountdownPosition): number {
		return position.endsWith('left') ? 1 : position.endsWith('right') ? 3 : 2;
	}

	/**
	 * Each element has its own grid cell, so none can cover another. When together they need
	 * more room than the screen has, the whole stage is scaled down.
	 */
	function fitToScreen(stage: HTMLElement) {
		let ratio = 1;
		const apply = () => {
			stage.style.width = stage.style.height = `${100 / ratio}%`;
			stage.style.transform = `scale(${ratio})`;
		};
		// always from full size, so a passing layout (an image or font still loading) can't leave
		// the screen small. Highlight items share one cell, so their turns resize nothing.
		const refit = () => {
			ratio = 1;
			apply();
			while (
				ratio > 0.3 &&
				(stage.scrollHeight > stage.clientHeight + 1 || stage.scrollWidth > stage.clientWidth + 1)
			) {
				ratio -= 0.025;
				apply();
			}
		};
		const observer = new ResizeObserver(refit);
		const watch = () => {
			observer.disconnect();
			for (const cell of stage.querySelectorAll('.countdown-slot')) observer.observe(cell);
			refit();
		};
		const columns = new MutationObserver(watch);
		for (const column of stage.children) columns.observe(column, { childList: true });
		window.addEventListener('resize', refit);
		watch();
		return {
			destroy() {
				observer.disconnect();
				columns.disconnect();
				window.removeEventListener('resize', refit);
			}
		};
	}

	let countdownValue = $state(countdown.countdownSeconds);
	// Video/track title and channel name for the visualizer marquee - fetched
	// from YouTube's oEmbed endpoint (see the $effect below), not persisted.
	let countdownMusicTitle = $state('');
	let countdownMusicAuthor = $state('');
	let musicIframeEl: HTMLIFrameElement | undefined = $state();
	let marqueeWrapEl: HTMLDivElement | undefined = $state();
	let marqueeTextEl: HTMLSpanElement | undefined = $state();
	// Whether the title is actually wider than its box - a short title that
	// fits doesn't need to (and shouldn't) scroll; see the $effect below.
	let marqueeScrolls = $state(false);

	const brutal = $derived(countdown.countdownTheme === 'brutalism');
	const soft = $derived(countdown.countdownTheme === 'soft');
	// the style's chosen background animations, each with its place in the stack
	const bgLayers = $derived.by(() => {
		const { options, layers: chosen } = themeAnimations();
		return options
			.filter((o) => chosen.includes(o.id))
			.map((o) => ({ id: o.id, z: chosen.indexOf(o.id) + 1 }));
	});
	// brutalism and soft bring their own typeface; classic takes the chosen one
	const countdownFontValue = $derived(
		soft
			? "'Urbanist', system-ui, sans-serif"
			: brutal
			? "'Archivo Black', system-ui, sans-serif"
			: (COUNTDOWN_FONTS.find((f) => f.id === countdown.countdownFont)?.value ??
					COUNTDOWN_FONTS[0].value)
	);
	const shownValue = $derived(preview ? countdown.countdownSeconds : countdownValue);
	const countdownDisplayParts = $derived(countdownParts(shownValue, countdown.countdownStyle));
	// horizontal alignment of the "Starting in" text, timer, and buttons
	// follows the left/center/right of the chosen position - left-* positions
	// align left, right-* positions align right, everything else stays centered.
	const countdownAlignClass = $derived(
		countdown.countdownPosition.includes('left')
			? 'items-start text-left'
			: countdown.countdownPosition.includes('right')
				? 'items-end text-right'
				: 'items-center text-center'
	);
	const countdownJustifyClass = $derived(
		countdown.countdownPosition.includes('left')
			? 'justify-items-start'
			: countdown.countdownPosition.includes('right')
				? 'justify-items-end'
				: 'justify-items-center'
	);
	const countdownMusicVideoId = $derived(extractYouTubeId(countdown.countdownMusicUrl));
	// Origin is required by the YouTube embed API for postMessage-based control;
	// only available in the browser, so this stays empty during SSR/prerender.
	const countdownMusicSrc = $derived.by(() => {
		if (!countdownMusicVideoId) return '';
		const start = extractYouTubeStart(countdown.countdownMusicUrl);
		const origin = typeof window !== 'undefined' ? window.location.origin : '';
		const params = new URLSearchParams({
			autoplay: '1',
			mute: '0',
			controls: '0',
			disablekb: '1',
			modestbranding: '1',
			rel: '0',
			playsinline: '1',
			loop: '1',
			playlist: countdownMusicVideoId,
			enablejsapi: '1',
			origin
		});
		if (start > 0) params.set('start', String(start));
		return `https://www.youtube.com/embed/${countdownMusicVideoId}?${params.toString()}`;
	});
	// the chosen visualizer position wins unless the timer just moved onto
	// it, in which case it falls back to the opposite slot so the two never
	// overlap - the settings UI also disables picking the timer's own slot
	const visualizerDisplayPosition = $derived(
		countdown.countdownVisualizerPosition === countdown.countdownPosition
			? oppositeCountdownPosition(countdown.countdownPosition)
			: countdown.countdownVisualizerPosition
	);
	const countdownMusicActive = $derived(countdown.countdownMusicEnabled && !!countdownMusicSrc);

	// counts countdownValue down to 0 once per second; the effect's own cleanup clears the pending timer whenever
	// countdownValue changes or the component unmounts.
	// `value` must be read synchronously (not just inside the setTimeout
	// callback) so Svelte tracks countdownValue as a dependency and reruns
	// this effect - and reschedules the next tick - on every decrement.
	$effect(() => {
		const value = countdownValue;
		if (preview) return;
		// zero stays on screen for a moment before it is over
		const timer = setTimeout(
			() => {
				if (value <= 0) ondone();
				else countdownValue -= 1;
			},
			value <= 0 ? 800 : 1000
		);
		return () => clearTimeout(timer);
	});

	// Fetches the current track's title and channel name from YouTube's
	// public oEmbed endpoint (no API key needed, CORS-enabled) so they can
	// scroll across the visualizer as a marquee. Re-runs whenever the video
	// ID changes; `cancelled` guards against an older request resolving
	// after a newer one has started.
	$effect(() => {
		const videoId = countdownMusicVideoId;
		countdownMusicTitle = '';
		countdownMusicAuthor = '';
		if (!videoId) return;

		let cancelled = false;
		const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
		fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`)
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (cancelled) return;
				if (typeof data?.title === 'string') countdownMusicTitle = data.title;
				if (typeof data?.author_name === 'string') countdownMusicAuthor = data.author_name;
			})
			.catch(() => {
				// blocked or offline - the marquee just stays hidden
			});
		return () => {
			cancelled = true;
		};
	});

	// The channel name is appended when we actually have one - a bare oEmbed
	// failure (title fetched but no author_name) still shows just the title.
	const countdownMusicMarqueeText = $derived(
		countdownMusicTitle && countdownMusicAuthor
			? `${countdownMusicTitle} · ${countdownMusicAuthor}`
			: countdownMusicTitle
	);

	// Only scroll the marquee when the text actually overflows its box - a
	// short title (+ channel name) marqueeing through empty trailing space
	// looks broken, so text that already fits just sits centered and static
	// instead. Re-runs (and re-measures after the DOM updates) whenever the
	// text or the bound elements change, and on window resize since the
	// box's width is partly viewport-relative (`min(220px, 45vw)`).
	$effect(() => {
		countdownMusicMarqueeText;
		const wrap = marqueeWrapEl;
		const text = marqueeTextEl;
		if (!wrap || !text) {
			marqueeScrolls = false;
			return;
		}
		function measure() {
			marqueeScrolls = text!.scrollWidth > wrap!.clientWidth;
		}
		tick().then(measure);
		window.addEventListener('resize', measure);
		return () => window.removeEventListener('resize', measure);
	});

	// Belt-and-suspenders loop: the `loop`+`playlist` params on the embed URL
	// already ask YouTube to replay the track on its own, but that native loop
	// is known to occasionally not kick in (autoplay-policy quirks, certain
	// videos). While the countdown is still running, listen for the IFrame
	// API's "ended" state and explicitly seek back to 0 and replay - so music
	// keeps looping for as long as the timer does, and simply stops (with the
	// iframe) once the overlay is removed.
	$effect(() => {
		if (!countdownMusicActive || !musicIframeEl) return;

		function handleMessage(e: MessageEvent) {
			if (e.origin !== 'https://www.youtube.com') return;
			let data: unknown;
			try {
				data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
			} catch {
				return;
			}
			const info = data as { event?: string; info?: number };
			if (info?.event !== 'onStateChange' || info.info !== 0) return;
			const player = musicIframeEl?.contentWindow;
			player?.postMessage(
				JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }),
				'https://www.youtube.com'
			);
			player?.postMessage(
				JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
				'https://www.youtube.com'
			);
		}

		window.addEventListener('message', handleMessage);
		return () => window.removeEventListener('message', handleMessage);
	});

	// Deterministic pseudo-random in [0, 1) from an integer seed. A plain
	// linear formula (seed * constant % range) still varies smoothly from
	// one seed to the next, which shows up as a visible diagonal sweep once
	// the seed is a grid cell's raster index - this scrambles that
	// correlation so neighboring cells get unrelated-looking values.
	function pseudoRandom(seed: number): number {
		const x = Math.sin(seed * 12.9898) * 43758.5453;
		return x - Math.floor(x);
	}

	// The big ticking number, split into segments (plain seconds under a
	// minute, clock-style above it) so each segment can be keyed on its own
	// value in the template - only the segment whose value actually just
	// changed (usually just seconds) re-mounts and plays the pop transition,
	// instead of the whole string popping on every tick.
	function countdownParts(
		totalSeconds: number,
		style: CountdownStyle
	): { value: string; unit?: string }[] {
		const { h, m, s } = secondsToHMS(totalSeconds);

		if (style === 'verbose') {
			const parts: { value: string; unit: string }[] = [];
			if (h) parts.push({ value: String(h), unit: 'h' });
			if (h || m) parts.push({ value: h ? String(m).padStart(2, '0') : String(m), unit: 'm' });
			parts.push({ value: h || m ? String(s).padStart(2, '0') : String(s), unit: 's' });
			return parts;
		}

		if (totalSeconds < 60) return [{ value: String(s) }];
		if (h > 0) {
			return [
				{ value: String(h) },
				{ value: String(m).padStart(2, '0') },
				{ value: String(s).padStart(2, '0') }
			];
		}
		return [{ value: String(m) }, { value: String(s).padStart(2, '0') }];
	}

	const highlights = $derived(
		countdown.countdownHighlightEnabled
			? parseHighlights(countdown.countdownHighlightJson).items
			: []
	);
	const taken = $derived(
		countdownMusicActive && countdown.countdownVisualizerEnabled
			? [countdown.countdownPosition, visualizerDisplayPosition]
			: [countdown.countdownPosition]
	);
	const highlightPosition = $derived(
		freeHighlightPosition(countdown.countdownHighlightPosition, taken)
	);
	const textShown = $derived(
		countdown.countdownTextEnabled &&
			!!(countdown.countdownTextTitle.trim() || countdown.countdownTextDescription.trim())
	);
	const textPosition = $derived(
		freePosition(
			countdown.countdownTextPosition,
			highlights.length ? [...taken, ...highlightCells(highlightPosition)] : taken
		)
	);
	const textAlignClass = $derived(
		textPosition.includes('left')
			? 'sm:text-left'
			: textPosition.includes('right')
				? 'sm:text-right'
				: 'sm:text-center'
	);

	// the last seconds: the timer alone, big, in the middle of the screen
	const finale = $derived(!preview && countdownValue <= FINALE_SECONDS);
	const quietClass = $derived(`transition-[opacity,scale] duration-700 ${finale ? 'scale-95 opacity-0' : ''}`);
	// fading out after it is over or cancelled
	let leaving = $state(false);
	let timerDigitsEl: HTMLSpanElement | undefined = $state();

	/** Starts the big digits where the small ones are, so the timer seems to travel and grow. */
	function fromTimer(node: HTMLElement) {
		if (!timerDigitsEl || matchMedia('(prefers-reduced-motion: reduce)').matches) return { duration: 0 };
		const from = timerDigitsEl.getBoundingClientRect();
		const to = node.getBoundingClientRect();
		const dx = from.x + from.width / 2 - (to.x + to.width / 2);
		const dy = from.y + from.height / 2 - (to.y + to.height / 2);
		// the stage may be scaled down to fit: compare the sizes as seen
		const shown = from.width / timerDigitsEl.offsetWidth;
		const ratio =
			(parseFloat(getComputedStyle(timerDigitsEl).fontSize) * shown) /
			parseFloat(getComputedStyle(node).fontSize);
		return {
			duration: 900,
			easing: cubicInOut,
			css: (t: number, u: number) =>
				`transform: translate(${dx * u}px, ${dy * u}px) scale(${t + ratio * u})`
		};
	}

	function onkeydown(e: KeyboardEvent) {
		if (preview || leaving) return;
		if (e.key === 'Escape') oncancel();
		// Enter and Space on a focused highlight button press that button
		else if ((e.target as Element).closest('[data-highlight-nav]')) return;
		else if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			ondone();
		}
	}
</script>

<svelte:window {onkeydown} />

<svelte:head>
	{#if soft}
		<link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@500;600;700&display=swap" rel="stylesheet" />
	{/if}
	{#if brutal}
		<link
			rel="stylesheet"
			href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Mono:wght@400;700&display=swap"
		/>
	{/if}
</svelte:head>

<!-- a box for every digit: not every typeface gives them the same width -->
{#snippet digits(value: string | number)}
	<span class="inline-flex">
		{#each String(value) as digit, i (i)}<span class="inline-block w-[1ch] text-center">{digit}</span>{/each}
	</span>
{/snippet}

{#snippet timer()}
	<div
		class={`countdown-slot countdown-timer-block flex flex-col gap-4 ${countdownAlignClass} ${finale ? 'invisible' : ''}`}
		style={slot(countdown.countdownPosition)}
		inert={finale}
	>
		<p class="countdown-label font-mono text-lg uppercase tracking-wide text-fg-muted">Starting in</p>

		<!-- an unseen copy of the full time holds the width, so the card doesn't narrow as digits drop off -->
		<p
			style={`font-family:${countdownFontValue}`}
			class={`grid min-h-24 items-center font-extrabold tabular-nums sm:min-h-32 ${countdownJustifyClass}`}
		>
			<span aria-hidden="true" class="invisible flex h-0 items-center gap-1 overflow-hidden text-6xl [grid-area:1/1] sm:text-8xl">
				{#each countdownParts(countdown.countdownSeconds, countdown.countdownStyle) as part, i (i)}
					{#if countdown.countdownStyle === 'digital' && i > 0}
						<span>:</span>
					{/if}
					<span class="inline-flex items-baseline">
						{@render digits(part.value)}{#if part.unit}<span class="ml-0.5 text-[0.4em] font-normal">{part.unit}</span>{/if}
					</span>
				{/each}
			</span>
			<span
				bind:this={timerDigitsEl}
				class={`flex items-center gap-1 [grid-area:1/1] ${
					shownValue < 60 ? 'text-8xl sm:text-9xl' : 'text-6xl sm:text-8xl'
				}`}
			>
				{#each countdownDisplayParts as part, i (i)}
					{#if countdown.countdownStyle === 'digital' && i > 0}
						<span aria-hidden="true">:</span>
					{/if}
					{#key part.value}
						<span in:scale={{ duration: 350, start: 0.6 }} class="inline-flex items-baseline">
							{@render digits(part.value)}{#if part.unit}<span
									class="ml-0.5 text-[0.4em] font-normal text-fg-muted">{part.unit}</span
								>{/if}
						</span>
					{/key}
				{/each}
			</span>
		</p>

		<div class="flex items-center gap-4">
			<button
				onclick={oncancel}
				class="countdown-action font-mono text-xs uppercase tracking-wide text-fg-muted underline decoration-dotted transition hover:text-fg"
			>
				Cancel
			</button>
			<button
				onclick={ondone}
				title="Skip"
				class="countdown-action font-mono text-xs uppercase tracking-wide text-accent underline decoration-dotted transition hover:text-fg"
			>
				Skip
			</button>
		</div>
	</div>
{/snippet}

{#snippet highlight()}
	{#if highlights.length}
		<div
			class={`countdown-slot countdown-highlight-block max-w-full ${quietClass}`}
			inert={finale}
			style={`${slot(highlightPosition)} --row:${highlightPosition.startsWith('top') ? '1 / 3' : highlightPosition.startsWith('bottom') ? '2 / 4' : '1 / 4'};`}
		>
			<CountdownHighlight
				title={countdown.countdownHighlightTitle}
				items={highlights}
				seconds={countdown.countdownHighlightSeconds}
			/>
		</div>
	{/if}
{/snippet}

{#snippet customText()}
	{#if textShown}
		<div
			class={`countdown-slot countdown-text-block w-80 max-w-full text-center break-words sm:w-[clamp(20rem,30vw,32rem)] sm:max-w-none ${textAlignClass} ${quietClass}`}
			inert={finale}
			style={slot(textPosition)}
		>
			{#if countdown.countdownTextTitle.trim()}
				<p class="line-clamp-3 font-mono text-base font-bold sm:text-xl">
					{countdown.countdownTextTitle}
				</p>
			{/if}
			{#if countdown.countdownTextDescription.trim()}
				<p class="mt-2 line-clamp-8 text-sm whitespace-pre-line text-fg-muted sm:text-base">
					{countdown.countdownTextDescription}
				</p>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet visualizer()}
	<!-- Music visualizer: purely decorative CSS animation (not a real FFT of the YouTube
	     audio - a cross-origin iframe's audio can't be fed into the Web Audio API). -->
	{#if countdownMusicActive && countdown.countdownVisualizerEnabled}
		<div aria-hidden="true" class={`countdown-slot countdown-visualizer-block flex flex-col items-center gap-3 ${quietClass}`} style={slot(visualizerDisplayPosition)}>
				<span class="font-mono text-xs uppercase tracking-wide text-fg-muted">
					<Music />
				</span>
				{#if countdown.countdownVisualizerStyle === 'bars'}
					<div class="visualizer-bars">
						{#each Array(5) as _, i (i)}
							<span style={`animation-delay:${i * 0.12}s`}></span>
						{/each}
					</div>
				{:else if countdown.countdownVisualizerStyle === 'wave'}
					<div class="visualizer-wave">
						{#each Array(6) as _, i (i)}
							<span style={`animation-delay:${i * 0.1}s`}></span>
						{/each}
					</div>
				{:else}
					<div class="visualizer-pulse">
						{#each Array(3) as _, i (i)}
							<span style={`animation-delay:${i * 0.5}s`}></span>
						{/each}
					</div>
				{/if}

				<div class="h-5">
					{#if countdownMusicMarqueeText}
						<div
							bind:this={marqueeWrapEl}
							class={`visualizer-marquee ${marqueeScrolls ? 'is-scrolling' : ''}`}
						>
							<div class="visualizer-marquee-track">
								<span bind:this={marqueeTextEl}>{countdownMusicMarqueeText}</span>
								{#if marqueeScrolls}
									<span aria-hidden="true">{countdownMusicMarqueeText}</span>
								{/if}
							</div>
						</div>
					{/if}
				</div>
		</div>
	{/if}
{/snippet}

<div
	class={`fixed inset-0 z-100 overflow-hidden bg-bg text-fg ${brutal ? 'countdown-brutal' : ''} ${soft ? 'countdown-soft' : ''}`}
	out:fade|global={{ duration: preview ? 0 : 700, easing: cubicInOut }}
	onoutrostart={() => (leaving = true)}
>
	<!-- Full-screen background animation: decorative motion behind the timer,
	     not driven by real audio analysis (see the visualizer note below) -
	     painted first so every later element in this overlay stacks above it. -->
	{#if countdown.countdownBgAnimationEnabled}
		<div aria-hidden="true" class="pointer-events-none absolute inset-0 isolate overflow-hidden">
			<!-- the order of the elements stays put, so moving a layer doesn't restart its animation -->
			{#each bgLayers as layer (layer.id)}
				<div class="absolute inset-0 overflow-hidden" style={`z-index:${layer.z}`}>
					{#if soft}
						<SoftBackground animation={layer.id} />
					{:else if brutal}
						{#if layer.id === 'grid'}
							<div class="brutal-grid"></div>
						{:else if layer.id === 'stripes'}
							<div class="brutal-stripes top"></div>
					<div class="brutal-stripes bottom"></div>
						{:else if layer.id === 'shapes'}
							<div class="brutal-shapes">
						{#each Array(14) as _, i (i)}
							<span
								style={`left:${(i * 41 + 3) % 96}%; width:${2 + (i % 3)}rem; animation-duration:${11 + (i % 6)}s; animation-delay:-${(i * 2.3) % 13}s;`}
							></span>
						{/each}
					</div>
						{:else}
							<svg class="brutal-dashes" viewBox="0 0 100 100" preserveAspectRatio="none">
						{#each [10, 30, 70, 90] as y, i (y)}
							<path d={`M0 ${y} C 30 ${y - 14}, 70 ${y + 14}, 100 ${y}`} class={i % 2 ? 'back' : ''} />
						{/each}
					</svg>
						{/if}
					{:else}
						{#if layer.id === 'gradient'}
							<div class="bg-anim-gradient"></div>
						{:else if layer.id === 'aurora'}
							<div class="bg-anim-aurora">
					<span></span><span></span><span></span>
				</div>
						{:else if layer.id === 'ripple'}
							<div class="bg-anim-ripple">
					<span></span><span></span><span></span>
				</div>
						{:else if layer.id === 'particles'}
							<div class="bg-anim-particles">
					{#each Array(24) as _, i (i)}
						<span
							style={`left:${(i * 37) % 100}%; animation-duration:${6 + (i % 5)}s; animation-delay:${((i * 0.83) % 6).toFixed(2)}s;`}
						></span>
					{/each}
				</div>
						{:else}
							<div class="bg-anim-pixel">
					{#each Array(90) as _, i (i)}
						<span
							style={`animation-duration:${(5 + pseudoRandom(i) * 3.6).toFixed(2)}s; animation-delay:${(pseudoRandom(i + 1000) * 8).toFixed(2)}s;`}
						></span>
					{/each}
				</div>
						{/if}
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	<button
		onclick={oncancel}
		title="Cancel (Esc)"
		inert={finale}
		class={`countdown-close absolute top-3 right-3 z-10 cursor-pointer border border-border bg-bg-alt p-1.5 text-fg-muted transition-all duration-700 hover:border-accent/50 hover:text-fg ${finale ? 'opacity-0' : ''}`}
	>
		<X class="h-4 w-4" />
	</button>

	<div class="countdown-frame">
		<div class="countdown-stage" use:fitToScreen>
			<!-- columns lay their rows out on their own: what is in one never moves another's -->
			{#each [1, 2, 3] as column (column)}
				<div class="countdown-column" style={`--column:${column}; --justify:${['start', 'center', 'end'][column - 1]};`}>
					{#if columnOf(countdown.countdownPosition) === column}{@render timer()}{/if}
					{#if columnOf(highlightPosition) === column}{@render highlight()}{/if}
					{#if columnOf(textPosition) === column}{@render customText()}{/if}
					{#if columnOf(visualizerDisplayPosition) === column}{@render visualizer()}{/if}
				</div>
			{/each}
		</div>
	</div>

	{#if finale}
		<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6">
			<p
				in:fade={{ delay: 500, duration: 500 }}
				class="countdown-label font-mono text-xl uppercase tracking-widest text-fg-muted sm:text-2xl"
			>
				Starting in
			</p>

			<!-- grows once more as the whole screen fades away -->
			<div class={`transition-[scale] duration-700 ease-in ${leaving ? 'scale-150' : ''}`}>
				<p
					in:fromTimer
					role="timer"
					style={`font-family:${countdownFontValue}; font-size:min(55vh, 45vw)`}
					class={`countdown-finale flex items-center leading-none font-extrabold tabular-nums transition-colors duration-500 ${countdownValue === 0 ? 'text-accent' : ''}`}
				>
					{#key countdownValue}
						<!-- each second lands; the first one is carried here by the flight above -->
						<span in:scale={{ duration: 500, start: 1.35 }} class="inline-block">
							{@render digits(countdownValue)}{#if countdown.countdownStyle === 'verbose'}<span
									class="text-[0.3em] font-normal text-fg-muted">s</span
								>{/if}
						</span>
					{/key}
				</p>
			</div>

			<div in:fade={{ delay: 500, duration: 500 }} class="pointer-events-auto flex items-center gap-6">
				<button
					onclick={oncancel}
					class="countdown-action cursor-pointer font-mono text-sm uppercase tracking-wide text-fg-muted underline decoration-dotted transition hover:text-fg"
				>
					Cancel
				</button>
				<button
					onclick={ondone}
					title="Skip"
					class="countdown-action cursor-pointer font-mono text-sm uppercase tracking-wide text-accent underline decoration-dotted transition hover:text-fg"
				>
					Skip
				</button>
			</div>
		</div>
	{/if}

	<!-- Audio-only YouTube embed: kept off-screen (not display:none, which
	     would pause it) rather than visually rendered, per the Countdown
	     settings "Play music" option. Re-mounted fresh each time `counting`
	     flips true so playback always restarts from the top of the track,
	     and torn down (stopping audio) as soon as the countdown ends or is cancelled. -->
	{#if countdownMusicActive && !preview}
		<iframe
			bind:this={musicIframeEl}
			src={countdownMusicSrc}
			title="Countdown music"
			aria-hidden="true"
			allow="autoplay; encrypted-media"
			class="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
		></iframe>
	{/if}


</div>

<style>
	/* the screen's margin, the same whatever the stage inside is scaled to */
	.countdown-frame {
		position: absolute;
		inset: 3.5rem 1rem;
	}
	/* narrow screens: one column, top to bottom */
	.countdown-stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: space-between;
		justify-items: center;
		gap: 2rem;
		transform-origin: top left;
	}
	.countdown-column {
		display: contents;
	}
	@media (min-width: 640px) {
		.countdown-frame {
			inset: 4rem;
		}
		.countdown-stage {
			grid-template-columns: 1fr auto 1fr;
			/* the columns get the screen's height, not their content's: else a tall card counts twice */
			grid-template-rows: minmax(0, 1fr);
			align-content: stretch;
			justify-items: stretch;
			column-gap: 1rem;
		}
		/* equal top and bottom rows keep the middle one at the middle of the screen */
		.countdown-column {
			display: grid;
			grid-column: var(--column);
			grid-row: 1;
			grid-template-rows: minmax(min-content, 1fr) auto minmax(min-content, 1fr);
			row-gap: 2rem;
		}
		.countdown-slot {
			grid-row: var(--row);
			align-self: var(--align);
			justify-self: var(--justify);
		}
	}

	/* Full-screen background animations behind the countdown, and the small
	   corner visualizer below it, are both decorative CSS loops - not a
	   real-time frequency analysis of the audio. YouTube's iframe is
	   cross-origin, so its audio stream can't be piped into the Web Audio
	   API for genuine FFT-driven motion. */
	.bg-anim-gradient {
		position: absolute;
		inset: -25%;
		background: linear-gradient(
			120deg,
			color-mix(in srgb, var(--color-accent) 30%, transparent),
			transparent 35%,
			color-mix(in srgb, var(--color-accent) 22%, transparent) 65%,
			transparent 90%
		);
		background-size: 220% 220%;
		filter: blur(50px);
		animation: bg-anim-gradient-move 10s ease-in-out infinite;
	}
	@keyframes bg-anim-gradient-move {
		0%,
		100% {
			background-position: 0% 30%;
		}
		50% {
			background-position: 100% 70%;
		}
	}

	.bg-anim-aurora {
		position: absolute;
		inset: 0;
	}
	.bg-anim-aurora span {
		position: absolute;
		width: 45vmax;
		height: 45vmax;
		border-radius: 9999px;
		background: radial-gradient(
			circle,
			color-mix(in srgb, var(--color-accent) 60%, transparent),
			transparent 70%
		);
		filter: blur(60px);
		animation: bg-anim-aurora-move 12s ease-in-out infinite;
	}
	.bg-anim-aurora span:nth-child(1) {
		top: -15%;
		left: -10%;
		animation-delay: 0s;
	}
	.bg-anim-aurora span:nth-child(2) {
		right: -15%;
		bottom: -10%;
		animation-delay: -4s;
	}
	.bg-anim-aurora span:nth-child(3) {
		top: 30%;
		left: 35%;
		animation-delay: -8s;
	}
	@keyframes bg-anim-aurora-move {
		0%,
		100% {
			transform: translate(0, 0) scale(1);
		}
		50% {
			transform: translate(8%, 10%) scale(1.2);
		}
	}

	.bg-anim-ripple {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.bg-anim-ripple span {
		position: absolute;
		width: 18vmin;
		height: 18vmin;
		border-radius: 9999px;
		border: 2px solid var(--color-accent);
		animation: bg-anim-ripple-move 3.6s ease-out infinite;
	}
	.bg-anim-ripple span:nth-child(1) {
		animation-delay: 0s;
	}
	.bg-anim-ripple span:nth-child(2) {
		animation-delay: -1.2s;
	}
	.bg-anim-ripple span:nth-child(3) {
		animation-delay: -2.4s;
	}
	@keyframes bg-anim-ripple-move {
		0% {
			transform: scale(0.2);
			opacity: 0.5;
		}
		100% {
			transform: scale(3.4);
			opacity: 0;
		}
	}

	.bg-anim-particles {
		position: absolute;
		inset: 0;
	}
	.bg-anim-particles span {
		position: absolute;
		bottom: -10px;
		width: 6px;
		height: 6px;
		border-radius: 9999px;
		background: var(--color-accent);
		opacity: 0;
		animation-name: bg-anim-particles-move;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}
	@keyframes bg-anim-particles-move {
		0% {
			transform: translateY(0) scale(1);
			opacity: 0;
		}
		10% {
			opacity: 0.55;
		}
		90% {
			opacity: 0.35;
		}
		100% {
			transform: translateY(-110vh) scale(0.5);
			opacity: 0;
		}
	}

	.bg-anim-pixel {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(14, 1fr);
		/* auto (not 1fr) lets each cell's aspect-ratio actually drive the row
		   height - with 1fr both axes are stretched to definite sizes and
		   aspect-ratio is ignored, which is why cells came out rectangular */
		grid-auto-rows: auto;
		align-content: center;
		gap: 3px;
		padding: 3px;
	}
	.bg-anim-pixel span {
		aspect-ratio: 1;
		background: var(--color-accent);
		opacity: 0;
		animation-name: bg-anim-pixel-flicker;
		animation-timing-function: steps(1, jump-end);
		animation-iteration-count: infinite;
	}
	@keyframes bg-anim-pixel-flicker {
		0%,
		45% {
			opacity: 0;
		}
		50%,
		90% {
			opacity: 0.4;
		}
		95%,
		100% {
			opacity: 0;
		}
	}

	/* Music visualizers: decorative CSS pulses, not a real-time frequency
	   analysis of the audio - YouTube's iframe is cross-origin, so its audio
	   stream can't be piped into the Web Audio API for genuine FFT bars. */
	.visualizer-bars {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		height: 80px;
	}
	.visualizer-bars span {
		width: 10px;
		border-radius: 2px;
		background: var(--color-accent);
		animation: visualizer-bars 0.9s ease-in-out infinite;
	}
	@keyframes visualizer-bars {
		0%,
		100% {
			height: 20%;
		}
		50% {
			height: 100%;
		}
	}

	.visualizer-wave {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 64px;
	}
	.visualizer-wave span {
		width: 12px;
		height: 12px;
		border-radius: 9999px;
		background: var(--color-accent);
		animation: visualizer-wave 1.1s ease-in-out infinite;
	}
	@keyframes visualizer-wave {
		0%,
		100% {
			transform: translateY(0);
			opacity: 0.5;
		}
		50% {
			transform: translateY(-22px);
			opacity: 1;
		}
	}

	.visualizer-pulse {
		position: relative;
		width: 64px;
		height: 64px;
	}
	.visualizer-pulse span {
		position: absolute;
		inset: 0;
		border-radius: 9999px;
		border: 3px solid var(--color-accent);
		animation: visualizer-pulse 1.8s ease-out infinite;
	}
	@keyframes visualizer-pulse {
		0% {
			transform: scale(0.3);
			opacity: 1;
		}
		100% {
			transform: scale(2.2);
			opacity: 0;
		}
	}

	/* Track title marquee: only scrolls when the title is actually wider than
	   the box (`.is-scrolling`, toggled from measuring scrollWidth vs
	   clientWidth in JS) - a title that fits sits centered and still, since
	   animating a duplicate copy through empty space looks broken. When it
	   does scroll, two copies of the text are placed back-to-back and slid
	   left by exactly half the track's width, so the loop point is seamless
	   regardless of title length. */
	.visualizer-marquee {
		width: min(220px, 45vw);
		overflow: hidden;
	}
	.visualizer-marquee.is-scrolling {
		mask-image: linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent);
		-webkit-mask-image: linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent);
	}
	.visualizer-marquee-track {
		display: flex;
		justify-content: center;
		width: 100%;
	}
	.visualizer-marquee.is-scrolling .visualizer-marquee-track {
		width: max-content;
		justify-content: flex-start;
		animation: visualizer-marquee 12s linear infinite;
	}
	.visualizer-marquee-track span {
		flex-shrink: 0;
		white-space: nowrap;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.02em;
		color: var(--color-fg-muted);
	}
	.visualizer-marquee.is-scrolling .visualizer-marquee-track span {
		padding-right: 2.5rem;
	}
	@keyframes visualizer-marquee {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-50%);
		}
	}
</style>
