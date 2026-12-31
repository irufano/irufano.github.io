<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import CategorySidebar from '#lib/components/CategorySidebar.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { formatDate } from '#lib/utils/date.ts';
	import type { PageData } from './$types';

	const PAGE_SIZE = 8;
	const title = 'Materials - irufano';
	const description = 'Interactive slides and learning materials.';

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let activeCategory = $state('');
	let page = $state(1);
	let searchScopedToCategory = $state(false);

	// query params can't be read during prerendering, so pick them up on mount
	onMount(() => {
		const params = new URL(window.location.href).searchParams;
		query = params.get('q') ?? '';
		activeCategory = params.get('category') ?? '';
		const parsed = Number(params.get('page'));
		page = Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
	});

	function syncUrl() {
		const params = new URLSearchParams();
		if (query.trim()) params.set('q', query.trim());
		if (activeCategory) params.set('category', activeCategory);
		if (page > 1) params.set('page', String(page));
		const search = params.toString();
		goto(search ? `?${search}` : '?', { replace: true, reset: false });
	}

	function selectCategory(slug: string) {
		activeCategory = activeCategory === slug ? '' : slug;
		searchScopedToCategory = false;
		page = 1;
		syncUrl();
	}

	function resetPage() {
		page = 1;
		syncUrl();
	}

	function goToPage(target: number) {
		page = Math.min(Math.max(1, target), totalPages);
		syncUrl();
	}

	const activeName = $derived(data.categories.find((c) => c.slug === activeCategory)?.name);

	const filtered = $derived(
		data.materials.filter((material) => {
			const q = query.trim().toLowerCase();
			// a search spans every category unless it was scoped to the selected one
			const inCategory =
				!activeCategory ||
				(q !== '' && !searchScopedToCategory) ||
				material.categorySlug === activeCategory;
			const matches =
				!q || [material.title, ...material.tags].some((v) => v.toLowerCase().includes(q));
			return inCategory && matches;
		})
	);

	const totalPages = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
	const paginated = $derived(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));

	// clamp if a filter change shrinks the result set below the current page
	$effect(() => {
		if (page > totalPages) page = totalPages;
	});
</script>

<Seo {title} {description} path="/materials" />

<section class="w-full flex-1 overflow-y-auto px-4 py-10 sm:px-6 scrollbar-gutter-stable">
	<div class="mx-auto w-full max-w-6xl">
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
			<CategorySidebar
				title="Materials"
				{description}
				categories={data.categories}
				total={data.materials.length}
				active={activeCategory}
				onselect={selectCategory}
			/>

			<div>
				<div class="relative {activeCategory ? 'mb-3' : 'mb-6'}">
					<span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							aria-hidden="true"
							class="h-3.5 w-3.5"
						>
							<circle cx="11" cy="11" r="7" />
							<path stroke-linecap="round" d="m20 20-3.5-3.5" />
						</svg>
					</span>
					<input
						type="search"
						aria-label="Search materials"
						placeholder="Search materials by name or tag..."
						bind:value={query}
						oninput={resetPage}
						class="w-full rounded-none border border-border bg-bg-alt py-2 pl-10 pr-4 text-xs text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
					/>
				</div>

				{#if activeCategory}
					<label class="mb-6 ml-2 flex w-fit items-center gap-2 text-xs text-fg-muted">
						<input
							type="checkbox"
							bind:checked={searchScopedToCategory}
							onchange={resetPage}
							class="h-3.5 w-3.5 accent-accent"
						/>
						Search only in "{activeName}"
					</label>
				{/if}

				{#if filtered.length}
					<div class="grid grid-cols-1 sm:grid-cols-2 pl-px pt-px *:-ml-px *:-mt-px *:hover:z-20">
						{#each paginated as material (material.href)}
							<div
								class="group relative flex flex-col gap-3 border border-border bg-bg-alt p-5 transition hover:border-accent/50"
							>
								{#if material.image}
									<img src={material.image} alt="" class="aspect-video w-full object-cover" />
								{/if}
								<div class="flex items-center gap-2 font-mono text-xs text-fg-muted">
									<span class="border border-accent/25 px-2 py-0.5 text-accent">{material.category}</span>
									<span>&middot;</span>
									<time datetime={material.date}>{formatDate(material.date)}</time>
									<span>&middot;</span>
									<span>{material.type}</span>
								</div>
								<h2 class="text-lg font-bold text-fg transition group-hover:text-accent sm:text-xl">
									<!-- a static HTML file, not an app page: load it as a full document -->
									<a href={material.href} data-sveltekit-reload class="after:absolute after:inset-0">
										{material.title}
									</a>
								</h2>
								<p class="line-clamp-2 text-sm text-fg-muted">{material.description}</p>
								<div class="mt-auto flex flex-wrap gap-1.5 pt-1">
									{#each material.tags as tag (tag)}
										<span class="rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] text-fg-muted">{tag}</span>
									{/each}
								</div>
							</div>
						{/each}
					</div>

					<Pagination {page} total={totalPages} onchange={goToPage} />
				{:else}
					<div class="border border-dashed border-border py-16 text-center text-sm text-fg-muted">
						No materials found{query ? ` for "${query}"` : ''}.
					</div>
				{/if}
			</div>
		</div>
	</div>
</section>
