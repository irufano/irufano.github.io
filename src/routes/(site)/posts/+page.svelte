<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import CategorySidebar from "$lib/components/CategorySidebar.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import PostCard from "$lib/components/PostCard.svelte";
  import Seo from '$lib/components/Seo.svelte';
  import type { PageData } from "./$types";

  const PAGE_SIZE = 8;
  const title = "Posts - irufano";
  const description = "Developer notes and docs.";

  let { data }: { data: PageData } = $props();

  let query = $state("");
  let activeCategory = $state("");
  let page = $state(1);
  let searchScopedToCategory = $state(false);

  // query params can't be read during prerendering, so pick them up on mount
  onMount(() => {
    const params = new URL(window.location.href).searchParams;
    query = params.get("q") ?? "";
    activeCategory = params.get("category") ?? "";
    const parsedPage = Number(params.get("page"));
    page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  });

  function syncUrl() {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeCategory) params.set("category", activeCategory);
    if (page > 1) params.set("page", String(page));
    const search = params.toString();
    goto(search ? `?${search}` : "?", {
      replace: true,
      reset: false,
    });
  }

  function selectCategory(slug: string) {
    activeCategory = activeCategory === slug ? "" : slug;
    searchScopedToCategory = false;
    page = 1;
    syncUrl();
  }

  function handleSearchInput() {
    page = 1;
    syncUrl();
  }

  function goToPage(target: number) {
    page = Math.min(Math.max(1, target), totalPages);
    syncUrl();
  }



  const filteredPosts = $derived(
    data.posts.filter((post) => {
      const hasQuery = query.trim().length > 0;
      const matchesCategory =
        !activeCategory || post.categorySlug === activeCategory;
      const matchesQuery =
        !hasQuery ||
        post.title.toLowerCase().includes(query.trim().toLowerCase());

      // while searching, only enforce the category filter if the user opted
      // into a category-scoped search - otherwise search spans all posts
      const categoryFilterApplies = !hasQuery || searchScopedToCategory;

      return matchesQuery && (categoryFilterApplies ? matchesCategory : true);
    }),
  );

  const totalPages = $derived(
    Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE)),
  );

  const paginatedPosts = $derived(
    filteredPosts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  );

  // clamp if a filter change shrinks the result set below the current page
  $effect(() => {
    if (page > totalPages) page = totalPages;
  });
</script>

<Seo {title} {description} path="/posts" />

<section
  class="w-full flex-1 overflow-y-auto px-4 py-10 sm:px-6 scrollbar-gutter-stable"
>
  <div class="mx-auto w-full max-w-6xl">
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
      <CategorySidebar
        title="Posts"
        {description}
        categories={data.categories}
        total={data.posts.length}
        active={activeCategory}
        onselect={selectCategory}
      />

      <div>
        <div class="relative {activeCategory ? 'mb-3' : 'mb-6'}">
          <span
            class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
          >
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
            placeholder="Search posts by name..."
            bind:value={query}
            oninput={handleSearchInput}
            class="w-full rounded-none border border-border bg-bg-alt py-2 pl-10 pr-4 text-xs text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
          />
        </div>

        {#if activeCategory}
          {const activeCategoryName = $derived(
            data.categories.find(
              (category) => category.slug === activeCategory,
            )?.name,
          )}
          <label
            class="mb-6 ml-2 flex w-fit items-center gap-2 text-xs text-fg-muted"
          >
            <input
              type="checkbox"
              bind:checked={searchScopedToCategory}
              onchange={() => {
                page = 1;
                syncUrl();
              }}
              class="h-3.5 w-3.5 accent-accent"
            />
            Search only in "{activeCategoryName}"
          </label>
        {/if}

        {#if filteredPosts.length}
          <div class="grid grid-cols-1 sm:grid-cols-2 pl-px pt-px *:-ml-px *:-mt-px *:hover:z-20">
            {#each paginatedPosts as post (post.slug + post.categorySlug)}
              <PostCard {post} />
            {/each}
          </div>

          <Pagination {page} total={totalPages} onchange={goToPage} />
        {:else}
          <div
            class="rounded-none border border-dashed border-border py-16 text-center text-sm text-fg-muted"
          >
            No posts found{query ? ` for "${query}"` : ""}.
          </div>
        {/if}
      </div>
    </div>
  </div>
</section>
