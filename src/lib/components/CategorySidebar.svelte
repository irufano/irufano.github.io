<!-- Page title plus category filter, beside the posts and materials lists. -->
<script lang="ts">
	import type { CategorySummary } from '#lib/server/posts.ts';

	interface Props {
		title: string;
		description: string;
		categories: CategorySummary[];
		/** Number of items across all categories. */
		total: number;
		/** Selected category slug; empty for all. */
		active: string;
		onselect: (slug: string) => void;
	}

	let { title, description, categories, total, active, onselect }: Props = $props();

	let query = $state('');
	let open = $state(false);

	const activeName = $derived(categories.find((c) => c.slug === active)?.name ?? 'All');
	const filtered = $derived(
		categories.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
	);

	const itemClass = (selected: boolean) =>
		`flex items-center justify-between rounded-none px-3 py-1.5 text-left font-mono text-xs transition cursor-pointer ${
			selected ? 'bg-accent text-accent-fg' : 'text-fg-muted hover:bg-bg-alt hover:text-fg'
		}`;
</script>

<aside>
	<div class="flex flex-col gap-4 lg:sticky lg:top-0">
		<div class="mb-4">
			<h1 class="font-mono text-2xl font-extrabold text-fg sm:text-3xl">{title}</h1>
			<p class="mt-2 text-sm text-fg-muted">{description}</p>
		</div>

		<button
			type="button"
			onclick={() => (open = !open)}
			aria-expanded={open}
			aria-controls="categories-filter categories-list"
			class="order-1 flex w-full items-center justify-between font-mono text-xs font-semibold uppercase tracking-wide text-fg-muted lg:order-2 lg:pointer-events-none lg:cursor-default"
		>
			<span>Categories</span>
			<span class="flex items-center gap-4 justify-between">
				{#if !open}
					<span
						class="rounded-none bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold normal-case tracking-normal text-accent-fg lg:hidden"
					>
						{activeName}
					</span>
				{/if}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					class="h-3 w-3 shrink-0 transition-transform lg:hidden {open ? 'rotate-180' : ''}"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
				</svg>
			</span>
		</button>

		<div id="categories-filter" class="relative order-2 lg:order-1 {open ? 'block' : 'hidden'} lg:block">
			<span class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					class="h-3.5 w-3.5"
				>
					<circle cx="11" cy="11" r="7" />
					<path stroke-linecap="round" d="m20 20-3.5-3.5" />
				</svg>
			</span>
			<input
				type="text"
				placeholder="Filter categories..."
				bind:value={query}
				class="w-full rounded-none border border-border bg-bg-alt py-2 pl-8 pr-3 text-xs text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
		</div>

		<nav id="categories-list" class="order-3 flex-col gap-0.5 {open ? 'flex' : 'hidden'} lg:flex">
			<button onclick={() => onselect('')} class={itemClass(active === '')}>
				<span>All</span>
				<span>{total}</span>
			</button>
			{#each filtered as category (category.slug)}
				<button onclick={() => onselect(category.slug)} class={itemClass(active === category.slug)}>
					<span>{category.name}</span>
					<span>{category.count}</span>
				</button>
			{/each}
			{#if !filtered.length}
				<p class="px-3 py-2 text-xs text-fg-muted">No categories found.</p>
			{/if}
		</nav>
	</div>
</aside>
