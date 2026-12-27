<script lang="ts">
  import { TOOLS, groupToolsByCategory } from "$lib/tools";
  import { SITE_URL, DEFAULT_OG_IMAGE } from "$lib/seo";
  import Search from "lucide-svelte/icons/search";
  import SearchX from "lucide-svelte/icons/search-x";

  const title = "Tools - irufano";
  const description = "A collection of small developer tools and utilities.";

  let query = $state("");
  let searchInput: HTMLInputElement;

  function clearSearch() {
    query = "";
    searchInput.focus();
  }

  let filteredGroups = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? TOOLS.filter(
          (tool) =>
            tool.label.toLowerCase().includes(q) ||
            tool.description.toLowerCase().includes(q) ||
            tool.tags.some((tag) => tag.includes(q)),
        )
      : TOOLS;
    return groupToolsByCategory(filtered);
  });
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href="{SITE_URL}/tools" />

  <meta property="og:type" content="website" />
  <meta property="og:url" content="{SITE_URL}/tools" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={DEFAULT_OG_IMAGE} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={DEFAULT_OG_IMAGE} />
</svelte:head>

<section class="w-full px-4 py-10 sm:px-6">
  <h1 class="sr-only">Tools</h1>

  <div class="relative">
    <Search
      class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
    />
    <input
      type="text"
      placeholder="Search tools..."
      bind:value={query}
      bind:this={searchInput}
      class="w-full rounded-none border border-border bg-bg-alt py-2 pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
    />
  </div>

  <p class="sr-only" role="status">
    {filteredGroups.length ? "" : "No tools found"}
  </p>

  {#if filteredGroups.length}
    <div class="mt-8 space-y-8">
      {#each filteredGroups as group (group.category)}
        <div>
          <h2
            class="font-mono text-xs font-semibold uppercase tracking-wide text-fg-muted"
          >
            {group.category}
          </h2>
          <div
            class="mt-3 grid grid-cols-1 pl-px pt-px sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {#each group.tools as tool (tool.slug)}
              {@const Icon = tool.icon}
              <a
                href={`/tools/${tool.slug}`}
                class="group relative -ml-px -mt-px flex h-full flex-col gap-2 rounded-none border border-border bg-bg-alt p-5 transition hover:z-10 hover:border-accent/50 focus-visible:z-10"
              >
                <div class="flex p-2 bg-accent/10 items-center w-min">
                  <Icon class="h-5 w-5 text-accent" />
                </div>
                <h3
                  class="font-mono text-base font-bold text-fg transition group-hover:text-accent"
                >
                  {tool.label}
                </h3>
                <p class="text-sm text-fg-muted">{tool.description}</p>
                <ul class="mt-auto flex flex-wrap gap-1 pt-2">
                  {#each tool.tags as tag (tag)}
                    <li
                      class="border border-border px-1.5 py-0.5 font-mono text-xs text-fg-muted"
                    >
                      {tag}
                    </li>
                  {/each}
                </ul>
              </a>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div
      class="mt-8 flex flex-col items-center gap-4 border border-dashed border-border bg-bg-alt px-5 py-12 text-center"
    >
      <div class="bg-accent/10 p-3">
        <SearchX class="h-6 w-6 text-accent" />
      </div>
      <div>
        <p class="font-mono text-base font-bold text-fg">No tools found</p>
        <p class="mt-1 break-all font-mono text-xs text-fg-muted">
          <span class="select-none text-accent">$</span> search "{query}" &rarr; 0 results
        </p>
      </div>
      <button
        type="button"
        onclick={clearSearch}
        class="cursor-pointer border border-border px-3 py-1.5 font-mono text-xs text-fg transition hover:border-accent/50 hover:text-accent"
      >
        Clear search
      </button>
    </div>
  {/if}
</section>
