<script lang="ts">
	let { page, total, onchange }: { page: number; total: number; onchange: (page: number) => void } =
		$props();

	const arrow =
		'rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';
</script>

{#if total > 1}
	<nav aria-label="Pagination" class="mt-8 flex items-center justify-center gap-1.5">
		<button onclick={() => onchange(page - 1)} disabled={page === 1} aria-label="Previous page" class={arrow}>
			&larr;
		</button>
		{#each { length: total } as _, i (i)}
			<button
				onclick={() => onchange(i + 1)}
				class="min-w-8 rounded-none border px-2.5 py-1.5 font-mono text-xs transition cursor-pointer {page === i + 1
					? 'border-accent bg-accent text-accent-fg'
					: 'border-border text-fg-muted hover:border-accent/50 hover:text-fg'}"
			>
				{i + 1}
			</button>
		{/each}
		<button onclick={() => onchange(page + 1)} disabled={page === total} aria-label="Next page" class={arrow}>
			&rarr;
		</button>
	</nav>
{/if}
