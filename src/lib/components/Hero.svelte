<script lang="ts">
  import BorderGrid from "./BorderGrid.svelte";
  import CodeTyper from "./CodeTyper.svelte";
  import TestRunner from "./TestRunner.svelte";

  const links = [
    {
      label: "Posts",
      description: "Developer notes and docs",
      href: "/posts",
    },
    {
      label: "Materials",
      description: "Interactive slides",
      href: "/materials",
    },
    {
      label: "Tools",
      description: "Tools and utilities",
      href: "/tools",
    },
  ];
</script>

<BorderGrid {links}>
  {#snippet intro()}
    <h1
      class="text-3xl font-extrabold font-mono tracking-tight text-fg sm:text-5xl md:text-6xl"
    >
      The Developer's <br />Second
      <span class="text-accent">Brain</span>.
    </h1>

    <p
      class="mx-auto mt-4 max-w-xl text-sm font-mono font-light text-fg-muted sm:text-sm lg:mx-0"
    >
      A centralized system for organizing findings and converting technical
      notes into actionable assets.
    </p>
  {/snippet}
  {#snippet upper()}
    <CodeTyper />
  {/snippet}
  {#snippet lower()}
    <TestRunner />
  {/snippet}
</BorderGrid>
