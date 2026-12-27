<script lang="ts">
  import PixelBackground from "./PixelBackground.svelte";
  import CodeTyper from "./CodeTyper.svelte";
  import TestRunner from "./TestRunner.svelte";

  let section: HTMLElement;
  let column: HTMLElement;
  let terminal: HTMLElement;
  let intro: HTMLElement;
  let code: HTMLElement;
  let tests: HTMLElement;

  // border lines and the opaque terminal box, so the pixel animation never crosses them
  function pixelAvoid() {
    // the child PixelBackground first runs before these elements are bound
    if (!section || !column || !terminal || !intro || !code || !tests) return [];
    const s = section.getBoundingClientRect();
    const c = column.getBoundingClientRect();
    const t = terminal.getBoundingClientRect();
    const i = intro.getBoundingClientRect();
    const k = code.getBoundingClientRect();
    const r2 = tests.getBoundingClientRect();
    const rect = (l: number, t: number, r: number, b: number) => ({
      x: l,
      y: t,
      w: r - l,
      h: b - t,
    });
    const terminalBox = rect(t.left, t.top, t.right, t.bottom);
    // below lg there are no border lines or code/test blocks, only the terminal box
    if (!window.matchMedia("(min-width: 1024px)").matches) return [terminalBox];
    return [
      terminalBox,
      rect(k.left, k.top, k.right, k.bottom),
      rect(r2.left, r2.top, r2.right, r2.bottom),
      rect(c.left - 1, s.top, c.left + 1, s.bottom),
      rect(c.right - 1, s.top, c.right + 1, s.bottom),
      rect(c.left, t.top - 1, s.right, t.top + 1),
      rect(c.left, t.bottom - 1, s.right, t.bottom + 1),
      rect(s.left, i.bottom - 1, c.left, i.bottom + 1),
    ];
  }

  const links = [
    {
      label: "Posts",
      description: "Developer notes and docs",
      href: "/posts",
    },
    {
      label: "Tools",
      description: "Tools and utilities",
      href: "/tools",
    },
  ];
</script>

<section
  bind:this={section}
  class="relative flex w-full flex-1 flex-col overflow-hidden px-4 py-4 sm:px-6 lg:py-0"
>
  <PixelBackground avoid={pixelAvoid} />

  <div
    class="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 content-center gap-6 lg:grid-cols-[5fr_4fr] lg:content-stretch lg:gap-0"
  >
    <div class="lg:grid lg:grid-rows-[5fr_2fr]">
      <div
        bind:this={intro}
        class="relative flex flex-col justify-center text-center lg:py-10 lg:pr-8 lg:text-left lg:after:absolute lg:after:right-0 lg:after:bottom-0 lg:after:w-screen lg:after:border-b lg:after:border-border"
      >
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
      </div>

      <!-- centred in the space below the horizontal line; large screens only -->
      <div class="hidden items-center lg:flex">
        <div bind:this={tests} class="w-full max-w-80">
          <TestRunner />
        </div>
      </div>
    </div>

    <div
      bind:this={column}
      class="grid lg:grid-rows-[1fr_auto_1fr] lg:border-x lg:border-border"
    >
      <!-- centred in the space above the terminal; terminal stays centred in the column -->
      <div class="hidden items-center pl-12 lg:flex">
        <div bind:this={code} class="w-full max-w-80">
          <CodeTyper />
        </div>
      </div>

      <div
        bind:this={terminal}
        class="relative mx-auto w-full max-w-lg border border-border bg-bg-alt shadow-sm lg:max-w-none lg:border-x-0 lg:shadow-none lg:after:absolute lg:after:-top-px lg:after:-bottom-px lg:after:left-full lg:after:w-screen lg:after:border-y lg:after:border-border"
      >
        <div class="flex items-center gap-1.5 border-b border-border px-3 py-2">
          <span class="h-2.5 w-2.5 rounded-full bg-fg-muted/30"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-fg-muted/30"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-fg-muted/30"></span>
        </div>
        <div class="divide-y divide-border">
          {#each links as link}
            <a
              href={link.href}
              class="group flex items-center justify-between gap-4 px-4 py-3 font-mono transition hover:bg-bg"
            >
              <span class="flex flex-col gap-0.5 text-left">
                <span class="text-sm text-fg">
                  <span class="select-none text-accent">$</span> cd {link.href}
                </span>
                <span class="text-xs text-fg-muted"># {link.description}</span>
              </span>
              <span
                class="shrink-0 text-fg-muted transition group-hover:translate-x-0.5 group-hover:text-accent"
              >
                &rarr;
              </span>
            </a>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
