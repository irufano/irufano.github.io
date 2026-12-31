<!-- The countdown settings: a modal when `onclose` is given, else part of the page. -->
<script lang="ts">
	import Timer from '@lucide/svelte/icons/timer';
	import Music from '@lucide/svelte/icons/music';
	import X from '@lucide/svelte/icons/x';
	import CountdownPreview from './CountdownPreview.svelte';
	import HighlightItemsEditor from './HighlightItemsEditor.svelte';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import {
		countdown,
		saveCountdown,
		secondsToHMS,
		formatDurationLabel,
		extractYouTubeId,
		youTubeTracks,
		oppositeCountdownPosition,
		parseHighlights,
		parseRedirectUrl,
		freePosition,
		freeHighlightPosition,
		highlightCells,
		MAX_TEXT_TITLE_LENGTH,
		MAX_TEXT_DESCRIPTION_LENGTH,
		MAX_HIGHLIGHT_HEADING_LENGTH,
		MIN_HIGHLIGHT_SECONDS,
		MAX_HIGHLIGHT_SECONDS,
		DEFAULT_HIGHLIGHT_SECONDS,
		MIN_COUNTDOWN_SECONDS,
		MAX_COUNTDOWN_SECONDS,
		DEFAULT_COUNTDOWN_SECONDS,
		COUNTDOWN_POSITIONS,
		COUNTDOWN_FONTS,
		COUNTDOWN_VISUALIZER_STYLES,
		COUNTDOWN_THEMES,
		themeAnimations,
		type CountdownPosition
	} from '#lib/state/countdown-timer.svelte.ts';

	let {
		onclose,
		onstart,
		redirect = false
	}: {
		onclose?: () => void;
		/** Given where the countdown is started by hand: there is then nothing to switch on. */
		onstart?: () => void;
		/** Offers a URL to open when the countdown ends. */
		redirect?: boolean;
	} = $props();

	const enabled = $derived(!!onstart || countdown.countdownEnabled);
	const initialDuration = secondsToHMS(countdown.countdownSeconds);
	let countdownHours = $state(initialDuration.h);
	let countdownMinutes = $state(initialDuration.m);
	let countdownSecondsPart = $state(initialDuration.s);

	// total seconds derived from the H/M/S fields, clamped to a sane range
	$effect(() => {
		const total = countdownHours * 3600 + countdownMinutes * 60 + countdownSecondsPart;
		countdown.countdownSeconds = Number.isFinite(total)
			? Math.min(MAX_COUNTDOWN_SECONDS, Math.max(MIN_COUNTDOWN_SECONDS, Math.round(total)))
			: DEFAULT_COUNTDOWN_SECONDS;
	});
	$effect(saveCountdown);

	const musicTracks = $derived(youTubeTracks(countdown.countdownMusicUrls));
	const isBadMusicUrl = (url: string) => url.trim() !== '' && extractYouTubeId(url) === null;
	const visualizerDisplayPosition = $derived(
		countdown.countdownVisualizerPosition === countdown.countdownPosition
			? oppositeCountdownPosition(countdown.countdownPosition)
			: countdown.countdownVisualizerPosition
	);

	const highlights = $derived(parseHighlights(countdown.countdownHighlightJson));
	const visualizerShown = $derived(
		countdown.countdownMusicEnabled &&
			musicTracks.length > 0 &&
			countdown.countdownVisualizerEnabled
	);
	const highlightTaken = $derived(
		visualizerShown
			? [countdown.countdownPosition, visualizerDisplayPosition]
			: [countdown.countdownPosition]
	);
	const highlightDisplayCells = $derived(
		highlightCells(freeHighlightPosition(countdown.countdownHighlightPosition, highlightTaken))
	);
	const highlightShownCells = $derived(
		countdown.countdownHighlightEnabled && highlights.items.length ? highlightDisplayCells : []
	);
	const textTaken = $derived([...highlightTaken, ...highlightShownCells]);
	const textDisplayPosition = $derived(freePosition(countdown.countdownTextPosition, textTaken));
	const textShownCells = $derived(
		countdown.countdownTextEnabled &&
			(countdown.countdownTextTitle.trim() || countdown.countdownTextDescription.trim())
			? [textDisplayPosition]
			: []
	);

	// each position grid dims the slots the other elements are in
	const timerBlocked = $derived([
		...(visualizerShown ? [visualizerDisplayPosition] : []),
		...highlightShownCells,
		...textShownCells
	]);
	const visualizerBlocked = $derived([
		countdown.countdownPosition,
		...highlightShownCells,
		...textShownCells
	]);
	// the highlight takes more than one slot, so a choice is blocked if any of them is
	const highlightBlocked = $derived(
		COUNTDOWN_POSITIONS.filter((pos) =>
			highlightCells(pos).some((c) => highlightTaken.includes(c) || textShownCells.includes(c))
		)
	);

	const redirectInvalid = $derived(
		countdown.countdownRedirectUrl.trim() !== '' &&
			parseRedirectUrl(countdown.countdownRedirectUrl) === null
	);

	const animations = $derived(themeAnimations());

	const musicButtonClass =
		'cursor-pointer p-0.5 text-fg-muted hover:text-fg disabled:cursor-default disabled:opacity-30';

	function swap<T>(items: T[], a: number, b: number): T[] {
		const next = [...items];
		[next[a], next[b]] = [next[b], next[a]];
		return next;
	}

	function clampField(value: number, max: number): number {
		if (!Number.isFinite(value)) return 0;
		return Math.min(max, Math.max(0, Math.round(value)));
	}
</script>

{#snippet toggle(on: boolean, label: string, onclick: () => void)}
	<button
		role="switch"
		aria-checked={on}
		aria-label={label}
		{onclick}
		class={`relative h-5 w-9 shrink-0 cursor-pointer border transition ${
			on ? 'border-accent bg-accent/20' : 'border-border bg-bg'
		}`}
	>
		<span
			class={`absolute top-0.5 h-3.5 w-3.5 transition-all ${
				on ? 'left-[1.15rem] bg-accent' : 'left-0.5 bg-fg-muted'
			}`}
		></span>
	</button>
{/snippet}

{#snippet layerPicker<T extends string>(
	options: { id: T; label: string }[],
	layers: T[],
	onchange: (next: T[]) => void
)}
	<div class="mt-2 flex flex-wrap gap-1">
		{#each options as option (option.id)}
			{const on = $derived(layers.includes(option.id))}
			<button
				onclick={() => onchange(on ? layers.filter((id) => id !== option.id) : [...layers, option.id])}
				aria-pressed={on}
				class={`cursor-pointer border px-2 py-1.5 text-xs font-mono transition ${
					on ? 'border-accent bg-accent text-bg' : 'border-border text-fg-muted hover:text-fg'
				}`}
			>
				{option.label}
			</button>
		{/each}
	</div>

	{#if layers.length > 1}
		<!-- front layer first, as in a drawing program -->
		<ul class="mt-2 border border-border font-mono text-xs">
			{#each [...layers].reverse() as id (id)}
				{const index = $derived(layers.indexOf(id))}
				{const label = $derived(options.find((o) => o.id === id)?.label)}
				<li class="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0">
					<span class="w-8 text-fg-muted">z {index + 1}</span>
					<span class="flex-1 text-fg">{label}</span>
					{#each [{ by: 1, name: 'up', Icon: ChevronUp }, { by: -1, name: 'down', Icon: ChevronDown }] as move (move.by)}
						<button
							onclick={() => onchange(swap(layers, index, index + move.by))}
							disabled={index + move.by < 0 || index + move.by >= layers.length}
							aria-label={`Move ${label} ${move.name}`}
							class="cursor-pointer p-0.5 text-fg-muted hover:text-fg disabled:cursor-default disabled:opacity-30"
						>
							<move.Icon class="h-4 w-4" />
						</button>
					{/each}
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

{#snippet positionGrid(
	selected: CountdownPosition[],
	taken: CountdownPosition[],
	onpick: (pos: CountdownPosition) => void
)}
	<div class="mt-2 grid w-24 grid-cols-3 gap-1">
		{#each COUNTDOWN_POSITIONS as pos (pos)}
			<button
				onclick={() => onpick(pos)}
				disabled={taken.includes(pos)}
				aria-label={pos}
				title={taken.includes(pos) ? `${pos} - taken` : pos}
				aria-pressed={selected.includes(pos)}
				class={`h-7 w-7 border transition ${
					selected.includes(pos) ? 'border-accent bg-accent/20' : 'border-border hover:border-accent/50'
				} ${taken.includes(pos) ? 'cursor-not-allowed opacity-30' : 'cursor-pointer'}`}
			></button>
		{/each}
	</div>
{/snippet}

<div
	class={onclose
		? 'fixed inset-0 z-100 flex justify-center bg-black/50 p-4 backdrop-blur-[2px]'
		: 'flex h-full justify-center p-4'}
>
	<div
		class={`flex h-full w-full max-w-md flex-col border bg-bg-alt text-fg md:max-w-3xl lg:max-w-7xl ${onclose ? 'border-accent shadow-2xl' : 'border-border'}`}
		role={onclose ? 'dialog' : undefined}
		aria-modal={onclose ? 'true' : undefined}
		aria-label="Countdown settings"
	>
		<div class="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
			<div class="flex items-center gap-2">
				<Timer class="h-4 w-4 text-accent" />
				<span class="font-mono text-xs font-bold uppercase tracking-wide text-fg-muted">
					Countdown settings
				</span>
			</div>
			{#if onclose}
				<button onclick={onclose} aria-label="Close" class="cursor-pointer text-fg-muted transition hover:text-fg">
					<X class="h-4 w-4" />
				</button>
			{/if}
		</div>

		<!-- settings in one column beside the preview, or under it on a narrow screen -->
		<div class="flex min-h-0 flex-1 flex-col lg:flex-row">
		<div class="h-2/5 shrink-0 border-b border-border p-4 lg:order-2 lg:h-auto lg:min-w-0 lg:flex-1 lg:shrink lg:border-b-0 lg:border-l">
			<CountdownPreview />
		</div>
		<div class="settings-scroll grid min-h-0 flex-1 grid-cols-1 content-start items-start gap-y-5 overflow-y-auto p-4 lg:w-96 lg:flex-none">
			<div class={`border-b border-border pb-5 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
				<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Countdown style</p>
				<div class="mt-2 inline-flex rounded-none border border-border">
					{#each COUNTDOWN_THEMES as t, i (t.id)}
						<button
							onclick={() => (countdown.countdownTheme = t.id)}
							aria-pressed={countdown.countdownTheme === t.id}
							class={`cursor-pointer px-3 py-1.5 text-xs font-mono transition ${
								countdown.countdownTheme === t.id ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
							} ${i > 0 ? 'border-l border-border' : ''}`}
						>
							{t.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="space-y-5">
			{#if !onstart}
				<label class="flex cursor-pointer items-center justify-between gap-3">
					<span class="text-sm font-bold text-fg">Show countdown before presenting</span>
					{@render toggle(countdown.countdownEnabled, 'Show countdown before presenting', () => (countdown.countdownEnabled = !countdown.countdownEnabled))}
				</label>
			{/if}

			<div class={enabled ? '' : 'pointer-events-none opacity-40'}>
				<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Duration</p>
				<div class="mt-2 flex items-end gap-1.5">
					<label class="flex flex-col gap-1">
						<span class="font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted">
							Hours
						</span>
						<input
							type="number"
							bind:value={countdownHours}
							onblur={() => (countdownHours = clampField(countdownHours, 23))}
							min="0"
							max="23"
							step="1"
							class="w-16 border border-border bg-bg px-2 py-1.5 text-center text-sm font-mono text-fg focus:border-accent focus:outline-none"
						/>
					</label>
					<span class="pb-2 font-mono text-fg-muted">:</span>
					<label class="flex flex-col gap-1">
						<span class="font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted">
							Min
						</span>
						<input
							type="number"
							bind:value={countdownMinutes}
							onblur={() => (countdownMinutes = clampField(countdownMinutes, 59))}
							min="0"
							max="59"
							step="1"
							class="w-16 border border-border bg-bg px-2 py-1.5 text-center text-sm font-mono text-fg focus:border-accent focus:outline-none"
						/>
					</label>
					<span class="pb-2 font-mono text-fg-muted">:</span>
					<label class="flex flex-col gap-1">
						<span class="font-mono text-[0.6rem] uppercase tracking-wide text-fg-muted">
							Sec
						</span>
						<input
							type="number"
							bind:value={countdownSecondsPart}
							onblur={() => (countdownSecondsPart = clampField(countdownSecondsPart, 59))}
							min="0"
							max="59"
							step="1"
							class="w-16 border border-border bg-bg px-2 py-1.5 text-center text-sm font-mono text-fg focus:border-accent focus:outline-none"
						/>
					</label>
				</div>
				<p class="mt-2 font-mono text-[0.65rem] text-fg-muted">
					Total: {formatDurationLabel(countdown.countdownSeconds)}
				</p>
			</div>

			<div class={enabled ? '' : 'pointer-events-none opacity-40'}>
				<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Timer style</p>
				<div class="mt-2 inline-flex rounded-none border border-border">
					<button
						onclick={() => (countdown.countdownStyle = 'digital')}
						class={`cursor-pointer px-3 py-1.5 text-xs font-mono transition ${
							countdown.countdownStyle === 'digital' ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
						}`}
					>
						Digital (05:30)
					</button>
					<button
						onclick={() => (countdown.countdownStyle = 'verbose')}
						class={`cursor-pointer border-l border-border px-3 py-1.5 text-xs font-mono transition ${
							countdown.countdownStyle === 'verbose' ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
						}`}
					>
						Verbose (5m 30s)
					</button>
				</div>
			</div>

			<div class={enabled ? '' : 'pointer-events-none opacity-40'}>
				<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Position</p>
				{@render positionGrid([countdown.countdownPosition], timerBlocked, (pos) => (countdown.countdownPosition = pos))}
			</div>

			{#if countdown.countdownTheme === 'classic'}
			<div class={enabled ? '' : 'pointer-events-none opacity-40'}>
				<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Font</p>
				<div class="mt-2 inline-flex rounded-none border border-border">
					{#each COUNTDOWN_FONTS as f, i (f.id)}
						<button
							onclick={() => (countdown.countdownFont = f.id)}
							style={`font-family:${f.value}`}
							class={`cursor-pointer px-3 py-1.5 text-xs transition ${
								countdown.countdownFont === f.id ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
							} ${i > 0 ? 'border-l border-border' : ''}`}
						>
							{f.label}
						</button>
					{/each}
				</div>
			</div>
			{/if}

			{#if redirect}
				<label class="block">
					<span class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">
						Redirect when it ends
					</span>
					<input
						type="text"
						inputmode="url"
						bind:value={countdown.countdownRedirectUrl}
						placeholder="https://example.com or /materials"
						aria-invalid={redirectInvalid}
						class="mt-2 w-full border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent/50"
					/>
					{#if redirectInvalid}
						<span class="mt-1 block font-mono text-[0.65rem] text-red-400">
							Start with http://, https:// or /
						</span>
					{:else}
						<span class="mt-1 block font-mono text-[0.65rem] text-fg-muted">
							Opens at zero or on Skip, not on Cancel. Leave empty to stay here.
						</span>
					{/if}
				</label>
			{/if}
			</div>

			<div class={`border-t border-border pt-4 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
				<label class="flex cursor-pointer items-center justify-between gap-3">
					<span class="flex items-center gap-1.5 text-sm font-bold text-fg">
						<Music class="h-3.5 w-3.5 text-fg-muted" />
						Play music (YouTube, audio only)
					</span>
					{@render toggle(countdown.countdownMusicEnabled, 'Play music during countdown', () => (countdown.countdownMusicEnabled = !countdown.countdownMusicEnabled))}
				</label>
				<div class={countdown.countdownMusicEnabled ? 'mt-2' : 'mt-2 pointer-events-none opacity-40'}>
					{#each countdown.countdownMusicUrls as url, i (i)}
						<div class="mt-2 flex items-center gap-1 first:mt-0">
							<span class="w-4 shrink-0 font-mono text-[0.65rem] text-fg-muted">{i + 1}</span>
							<input
								type="url"
								bind:value={countdown.countdownMusicUrls[i]}
								placeholder="https://www.youtube.com/watch?v=..."
								aria-label={`Music URL ${i + 1}`}
								aria-invalid={isBadMusicUrl(url)}
								class={`min-w-0 flex-1 border bg-bg px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-muted focus:outline-none ${
									isBadMusicUrl(url)
										? 'border-red-400 focus:border-red-400'
										: 'border-border focus:border-accent'
								}`}
							/>
							<button
								type="button"
								onclick={() => (countdown.countdownMusicUrls = swap(countdown.countdownMusicUrls, i, i - 1))}
								disabled={i === 0}
								aria-label={`Move music ${i + 1} up`}
								class={musicButtonClass}
							>
								<ChevronUp class="h-4 w-4" />
							</button>
							<button
								type="button"
								onclick={() => (countdown.countdownMusicUrls = swap(countdown.countdownMusicUrls, i, i + 1))}
								disabled={i === countdown.countdownMusicUrls.length - 1}
								aria-label={`Move music ${i + 1} down`}
								class={musicButtonClass}
							>
								<ChevronDown class="h-4 w-4" />
							</button>
							<button
								type="button"
								onclick={() => countdown.countdownMusicUrls.splice(i, 1)}
								disabled={countdown.countdownMusicUrls.length === 1}
								aria-label={`Remove music ${i + 1}`}
								class={musicButtonClass}
							>
								<X class="h-4 w-4" />
							</button>
						</div>
					{/each}
					<button
						type="button"
						onclick={() => countdown.countdownMusicUrls.push('')}
						class="mt-2 w-full cursor-pointer border border-dashed border-border py-1.5 font-mono text-xs text-fg-muted hover:border-accent/50 hover:text-fg"
					>
						+ Add music
					</button>
					{#if countdown.countdownMusicUrls.some(isBadMusicUrl)}
						<p class="mt-1 font-mono text-[0.65rem] text-red-400">
							A marked field doesn't look like a YouTube URL, so it is skipped.
						</p>
					{:else}
						<p class="mt-1 font-mono text-[0.65rem] text-fg-muted">
							Only the audio plays, in this order, starting over until the countdown ends.
						</p>
					{/if}
				</div>

				<div
					class={countdown.countdownMusicEnabled ? 'mt-4' : 'mt-4 pointer-events-none opacity-40'}
				>
					<label class="flex cursor-pointer items-center justify-between gap-3">
						<span class="text-sm font-bold text-fg">Show spectrum animation</span>
						{@render toggle(countdown.countdownVisualizerEnabled, 'Show spectrum animation during countdown', () => (countdown.countdownVisualizerEnabled = !countdown.countdownVisualizerEnabled))}
					</label>
					<div
						class={countdown.countdownVisualizerEnabled
							? 'mt-2 inline-flex rounded-none border border-border'
							: 'mt-2 inline-flex rounded-none border border-border pointer-events-none opacity-40'}
					>
						{#each COUNTDOWN_VISUALIZER_STYLES as v, i (v.id)}
							<button
								onclick={() => (countdown.countdownVisualizerStyle = v.id)}
								class={`cursor-pointer px-3 py-1.5 text-xs font-mono transition ${
									countdown.countdownVisualizerStyle === v.id
										? 'bg-accent text-bg'
										: 'text-fg-muted hover:text-fg'
								} ${i > 0 ? 'border-l border-border' : ''}`}
							>
								{v.label}
							</button>
						{/each}
					</div>
					<div class="mt-3">
						<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">
							Position
						</p>
						{@render positionGrid([visualizerDisplayPosition], visualizerBlocked, (pos) => (countdown.countdownVisualizerPosition = pos))}
						<p class="mt-2 font-mono text-[0.65rem] text-fg-muted">
							Dimmed slots are taken by other elements.
						</p>
					</div>
				</div>

				<div class="mt-5 border-t border-border pt-5">
					<label class="flex cursor-pointer items-center justify-between gap-3">
						<span class="text-sm font-bold text-fg">Show background animation</span>
						{@render toggle(countdown.countdownBgAnimationEnabled, 'Show full-screen background animation during countdown', () => (countdown.countdownBgAnimationEnabled = !countdown.countdownBgAnimationEnabled))}
					</label>
					<div class={countdown.countdownBgAnimationEnabled ? '' : 'pointer-events-none opacity-40'}>
						{@render layerPicker(animations.options, animations.layers, animations.set)}
					</div>
					<p class="mt-2 font-mono text-[0.65rem] text-fg-muted">
						Pick one or more. A higher z is drawn on top.
					</p>
				</div>
			</div>

			<div class={`border-t border-border pt-4 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
				<label class="flex cursor-pointer items-center justify-between gap-3">
					<span class="text-sm font-bold text-fg">Show highlight</span>
					{@render toggle(countdown.countdownHighlightEnabled, 'Show highlight during countdown', () => (countdown.countdownHighlightEnabled = !countdown.countdownHighlightEnabled))}
				</label>

				{#if countdown.countdownHighlightEnabled}
					<div class="mt-3 grid grid-cols-1 items-start gap-y-4">
						<div>
							<label class="mb-3 flex flex-col gap-1">
								<span class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Title</span>
								<input
									type="text"
									bind:value={countdown.countdownHighlightTitle}
									placeholder="Optional, shown above the card"
									maxlength={MAX_HIGHLIGHT_HEADING_LENGTH}
									class="w-full border border-border bg-bg px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
								/>
							</label>
							<HighlightItemsEditor />
						</div>
						<div class="space-y-4">
							<label class="flex flex-col gap-1">
								<span class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">
									Seconds per item
								</span>
								<input
									type="number"
									bind:value={countdown.countdownHighlightSeconds}
									onblur={() =>
										(countdown.countdownHighlightSeconds = Math.min(
											MAX_HIGHLIGHT_SECONDS,
											Math.max(
												MIN_HIGHLIGHT_SECONDS,
												countdown.countdownHighlightSeconds || DEFAULT_HIGHLIGHT_SECONDS
											)
										))}
									min={MIN_HIGHLIGHT_SECONDS}
									max={MAX_HIGHLIGHT_SECONDS}
									class="w-20 border border-border bg-bg px-2 py-1.5 text-center font-mono text-sm text-fg focus:border-accent focus:outline-none"
								/>
							</label>
							<div>
								<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Position</p>
								{@render positionGrid(highlightDisplayCells, highlightBlocked, (pos) => (countdown.countdownHighlightPosition = pos))}
							</div>
						</div>
					</div>
				{/if}
			</div>

			<div class={`border-t border-border pt-4 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
				<label class="flex cursor-pointer items-center justify-between gap-3">
					<span class="text-sm font-bold text-fg">Show custom text</span>
					{@render toggle(countdown.countdownTextEnabled, 'Show custom text during countdown', () => (countdown.countdownTextEnabled = !countdown.countdownTextEnabled))}
				</label>

				{#if countdown.countdownTextEnabled}
					<div class="mt-3 grid grid-cols-1 items-start gap-y-4">
						<div class="space-y-3">
							<label class="flex flex-col gap-1">
								<span class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Title</span>
								<input
									type="text"
									bind:value={countdown.countdownTextTitle}
									maxlength={MAX_TEXT_TITLE_LENGTH}
									class="w-full border border-border bg-bg px-2.5 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
								/>
							</label>
							<label class="flex flex-col gap-1">
								<span class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">
									Description
								</span>
								<textarea
									bind:value={countdown.countdownTextDescription}
									maxlength={MAX_TEXT_DESCRIPTION_LENGTH}
									rows="3"
									class="resize-y w-full border border-border bg-bg px-2.5 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
								></textarea>
							</label>
							<p class="font-mono text-[0.65rem] text-fg-muted">
								Max {MAX_TEXT_TITLE_LENGTH} and {MAX_TEXT_DESCRIPTION_LENGTH} characters.
							</p>
						</div>
						<div>
							<p class="font-mono text-[0.65rem] font-bold uppercase tracking-wide text-fg-muted">Position</p>
							{@render positionGrid([textDisplayPosition], textTaken, (pos) => (countdown.countdownTextPosition = pos))}
						</div>
					</div>
				{/if}
			</div>
		</div>
		</div>

		<div class="flex shrink-0 items-center justify-end border-t border-border px-4 py-3">
			<button
				onclick={onstart ?? onclose}
				class="cursor-pointer border border-accent/50 px-3 py-1.5 text-xs text-accent transition hover:bg-accent hover:text-bg"
			>
				{onstart ? 'Start' : 'Done'}
			</button>
		</div>
	</div>
</div>

<style>
	/* Always show where you are in the settings: a track in the site's colours, instead of the
	   system's overlay scrollbar that only appears while scrolling. */
	.settings-scroll {
		scrollbar-color: var(--color-border) var(--color-bg);
	}
	/* Chrome and Safari draw the parts below only when the standard properties are left unset */
	@supports selector(::-webkit-scrollbar) {
		.settings-scroll {
			scrollbar-width: auto;
			scrollbar-color: auto;
		}
	}
	.settings-scroll::-webkit-scrollbar-track {
		background: var(--color-bg);
		border-left: 1px solid var(--color-border);
	}
</style>
