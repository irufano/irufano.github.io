<script lang="ts">
	import type { TocItem } from '$lib/markdown';
	import { TOC_ACTIVE_OFFSET } from '$lib/utils/scroll';

	let { items }: { items: TocItem[] } = $props();
	let activeId = $state<string | null>(null);
	let listEl: HTMLElement | undefined = $state();
	let isScrolling = $state(false);

	$effect(() => {
		if (!listEl) return;
		let timeout: ReturnType<typeof setTimeout>;
		const handleScroll = () => {
			isScrolling = true;
			clearTimeout(timeout);
			timeout = setTimeout(() => {
				isScrolling = false;
			}, 600);
		};
		listEl.addEventListener('scroll', handleScroll);
		return () => {
			listEl?.removeEventListener('scroll', handleScroll);
			clearTimeout(timeout);
		};
	});

	$effect(() => {
		if (!items.length) return;
		const headingEls = items
			.map((item) => ({ id: item.id, el: document.getElementById(item.id) }))
			.filter((h): h is { id: string; el: HTMLElement } => !!h.el);
		if (!headingEls.length) return;

		const container = headingEls[0].el.closest<HTMLElement>('.overflow-y-auto');
		if (!container) return;

		// Active = the last heading (in document order) above the offset line,
		// none before the first one gets there. At the very bottom the last
		// heading wins, since a short closing section never reaches the line.
		const updateActive = () => {
			if (container.scrollTop + container.clientHeight >= container.scrollHeight - 2) {
				activeId = headingEls[headingEls.length - 1].id;
				return;
			}
			let current: string | null = null;
			for (const { id, el } of headingEls) {
				if (el.getBoundingClientRect().top <= TOC_ACTIVE_OFFSET) current = id;
			}
			activeId = current;
		};

		let ticking = false;
		const onScroll = () => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				updateActive();
				ticking = false;
			});
		};

		updateActive();
		container.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			container.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

{#if items.length}
	<nav aria-label="Table of contents" class="flex min-h-0 flex-col border-l border-border pl-4 text-sm">
		<p class="mb-2 flex shrink-0 items-center gap-2 text-xs font-semibold text-fg">
			<svg
				aria-hidden="true"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				class="h-3.5 w-3.5"
			>
				<path d="M4 6h16M4 12h10M4 18h16" />
			</svg>
			On this page
		</p>
		<ul
			bind:this={listEl}
			class="toc-list min-h-0 overflow-y-auto {isScrolling ? 'is-scrolling' : ''}"
		>
			{#each items as item (item.id)}
				<li>
					<a
						href={`#${item.id}`}
						aria-current={activeId === item.id ? 'true' : undefined}
						class="toc-link {item.depth === 3 ? 'depth-3' : ''} {item.depth === 4
							? 'depth-4'
							: ''} {activeId === item.id
							? 'active'
							: ''}"
					>
						{#if item.html}
							{@html item.html}
						{:else}
							{item.text}
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
