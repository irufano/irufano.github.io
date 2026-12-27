<script lang="ts">
	// pytest-style results shown in turn, themed on knowledge and the second brain;
	// every suite has 3 tests so the block is always 4 lines tall (3 tests + summary)
	const SUITES = [
		{ tests: ['capture_idea', 'tag_note', 'save_to_brain'], time: '0.12s' },
		{ tests: ['link_notes', 'find_backlinks', 'graph_edges'], time: '0.09s' },
		{ tests: ['search_by_tag', 'rank_results', 'recall_idea'], time: '0.21s' },
		{ tests: ['key_points', 'summarize_notes', 'drop_duplicates'], time: '0.15s' },
		{ tests: ['spaced_repetition', 'schedule_review', 'update_interval'], time: '0.08s' },
		{ tests: ['organize_topics', 'build_index', 'find_gaps'], time: '0.18s' },
		{ tests: ['sync_notes', 'daily_note', 'export_markdown'], time: '0.33s' }
	];
	const LINES = 4;

	const RESULT_MS = 450;
	const HOLD_MS = 3000;
	const PAUSE_MS = 600;

	let suite = $state(0);
	// how many result lines (3 tests + summary) are shown
	let shown = $state(0);

	let current = $derived(SUITES[suite]);

	$effect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			shown = SUITES[0].tests.length + 1;
			return;
		}

		let cancelled = false;
		let timer: ReturnType<typeof setTimeout>;
		const sleep = (ms: number) => new Promise<void>((resolve) => (timer = setTimeout(resolve, ms)));

		(async () => {
			let n = 0;
			while (!cancelled) {
				const { tests } = SUITES[n];
				suite = n;
				shown = 0;
				await sleep(PAUSE_MS);
				for (let i = 1; i <= tests.length + 1; i++) {
					shown = i;
					await sleep(RESULT_MS);
				}
				await sleep(HOLD_MS);
				n = (n + 1) % SUITES.length;
			}
		})();

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	});
</script>

{#snippet cursor()}
	<span
		class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent"
	></span>
{/snippet}

<!-- fixed height so the layout does not jump while the output grows -->
<pre
	class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre"
	style="height: calc({LINES} * 1.5em)"
	aria-hidden="true"><code
		>{#if shown === 0}<span class="block">{@render cursor()}</span
		>{/if}{#each current.tests as test, i}{#if shown > i}<span class="block"><span class="text-accent">✓</span> <span class="text-fg-muted">test_{test}</span>{#if shown === i + 1}{@render cursor()}{/if}</span
		>{/if}{/each}{#if shown > current.tests.length}<span class="block"><span class="text-accent">{current.tests.length} passed</span> <span class="text-fg-muted">in {current.time}</span>{@render cursor()}</span
		>{/if}</code
	></pre>

<style>
	.cursor {
		animation: blink 1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
