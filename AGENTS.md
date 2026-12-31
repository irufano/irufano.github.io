# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Commands

This project uses **Bun** (not npm/pnpm/yarn - see `.npmrc` / `bun.lock`).

```sh
bun install              # install dependencies
bun run dev              # dev server (add -- --open to open a browser tab)
bun run build            # production build (prerenders the whole site into build/)
bun run preview          # preview the production build
bun run check            # svelte-kit sync + svelte-check (type checking)
bun run check:watch      # same, in watch mode
```

There is no test suite and no lint script configured. When verifying changes, `bun run build` is the most reliable check since the site is fully prerendered - any broken internal link (including in Markdown post content) or invalid route fails the build, not just runtime.

## Architecture

This is a SvelteKit 2 (Svelte 5, runes mode) site built as **`irufano/irufano.github.io`**, a GitHub Pages user-page repo, deployed via `.github/workflows/deploy.yml` (Bun + `actions/deploy-pages`). The whole site is prerendered (`export const prerender = true` in `src/routes/+layout.ts`) and built with `@sveltejs/adapter-static`.

Notably, there is **no `svelte.config.js`** - since SvelteKit 2.62+, the adapter and Svelte compiler options are configured directly inside the `sveltekit()` Vite plugin in `vite.config.ts`. Don't add a `svelte.config.js` expecting it to take precedence; edit `vite.config.ts` instead.

Because the whole site prerenders, SvelteKit's crawler follows every internal link reachable from the routes at build time. A dead relative link inside Markdown post content (or a route) will crash `bun run build`, not just 404 at runtime - check for this when editing posts.

The site has two independent sections, both under a shared root layout:

- **`(site)` route group** - the blog: home page, posts list, tag pages, individual post pages.
- **`tools/` routes** - a collection of standalone client-side dev tools (JSON formatter, Base64 encoder, hash generator, etc.), each with its own layout (sidebar + navbar).

### Blog / posts pipeline

Posts are Markdown files under `/posts/<Category>/<post-slug>/<file>.md` at the repo root (not under `src/`). `src/lib/server/posts.ts` loads them all at build time via `import.meta.glob('/posts/**/*.md', { eager: true })`, deriving `category` and `slug` from the directory path and parsing frontmatter with `gray-matter`. Categories and tags are computed by grouping/slugifying these entries - there's no separate category/tag config; adding a post in a new category directory creates that category automatically.

Markdown rendering is a `unified` pipeline in `src/lib/markdown/index.ts`: remark (GFM, math, custom reference/sanitize/promote-display-math plugins, Shiki syntax highlighting) → rehype (KaTeX, slug, custom callouts/table-wrap/TOC plugins) → HTML string + a `TocItem[]`. Custom remark/rehype plugins live alongside it in `src/lib/markdown/`. This pipeline only runs server-side (`+page.server.ts` for post routes calls `getPostBySlug`).

Mermaid-syntax diagrams inside post HTML are drawn client-side with [Pele](https://pele.run) via `src/lib/client/mermaid.ts`; their colors come from the `--pele-*` variables in `src/routes/layout.css`.

### Materials

Standalone HTML pages (slide decks and the like). Rules for adding or changing one:

- **Location:** `materials/<Category>/<slug>/` at the repo root. The category is the folder name, as with posts; don't add a `category` field. In a series, number the folders with three digits (`001-system-design-101`, `002-caching`) and start each `title` in `meta.json` with the same number (`001 - System Design 101`); the number is dropped from the URL, so renumbering breaks no link and slugs must stay unique without it.
- **`index.html`:** self-contained, assets referenced by relative path. Each material may have its own style.
- **`meta.json`:** `title`, `description`, `date`, `tags` are required; `author`, `type` (default `slides`), `image`, `draft` are optional.
- **`content.md`:** every material has one, its text version for people and agents. Write it by hand, without frontmatter (`meta.json` provides it), covering what the HTML teaches, including what is only shown by interaction (simulation results, quiz answers). Root-relative links are made absolute.
- **Keep them in sync:** any change to the content of `index.html` must update `content.md` (and `meta.json` if title, description or tags change) in the same change.
- **Reserved keys:** the toolbar uses H, L, D and C, so materials must not bind them. Esc leaves the material when nothing is open: a material that closes something of its own with Esc must call `preventDefault()` on that keydown (an open `<dialog>` is detected without it).
- **Links** to a material use `data-sveltekit-reload` and the full `.../index.html` path, so they also work in dev.

How it is built: `src/lib/server/materials.ts` reads the folders at build time. `src/routes/materials/[category]/[slug]/[...file]` publishes each folder, adding to `index.html` the SEO tags (description, canonical, Open Graph, Twitter, JSON-LD, Markdown alternate) from `meta.json`, keeping any it already declares, and `static/material-toolbar.js`: a draggable floating toolbar (back, fullscreen, copy link, download and copy URL of the Markdown, zoom, laser pointer, drawing, countdown, hide) coloured by the visitor's active site theme (palettes are read from `src/routes/layout.css`). `src/routes/materials/[category]/[slug].md` publishes `content.md` at `/materials/<category>/<slug>.md`, which `llms.txt` lists. `(site)/materials` is the index page. The toolbar's countdown is the `/countdown` page in a frame; its timer and settings (`src/lib/components/countdown/`, `src/lib/state/countdown-timer.svelte.ts`) are shared with the MD Slide Viewer, so change them there.

### Tools

Each tool is registered in `src/lib/tools.ts` (`TOOLS` array: slug, label, description, icon, category) - this drives the tools index page and sidebar nav. A tool consists of:

- A route at `src/routes/tools/<slug>/+page.svelte`.
- Persistent UI state in `src/lib/state/<slug>.svelte.ts`, exported as a `$state({...})` object singleton (Svelte 5 runes). This keeps tool input/output state alive across navigation within the tools layout without prop drilling.

Adding a new tool means adding all three: an entry in `tools.ts`, a state module, and a route.

### Theming

Theme state lives in `src/lib/theme.svelte.ts` (a module-level `$state`, persisted to `localStorage`, mirrored onto `document.documentElement`'s `data-theme` attribute). Theme IDs double as Shiki syntax-highlighting theme names, so the code-block highlighting and the overall UI theme stay in sync - check both `THEMES` here and the Shiki setup in `remark-shiki.ts` when adding a theme.

### SEO

`src/lib/components/Seo.svelte` renders the title, description, canonical link, Open Graph/Twitter tags and JSON-LD; every page uses it instead of writing those tags in its own `<svelte:head>`. Site-wide values (`SITE_URL`, `DEFAULT_OG_IMAGE`) live in `src/lib/seo.ts`. A post's preview image is picked in `src/lib/server/posts.ts`: frontmatter `image`, else the first image in the body, else `static/og-image.png` (1200x630) - only raster URLs ending in png/jpg/gif/webp count. `src/routes/sitemap.xml/+server.ts` is a prerendered endpoint (not a static file) that builds `sitemap.xml` from `getAllPosts()`, `getAllTags()`, and `TOOLS` at build time, so new posts/tools/tags are picked up automatically - don't reintroduce a static `static/sitemap.xml`. The post detail page (`src/routes/(site)/posts/[category]/[slug]/+page.svelte`) also passes BlogPosting JSON-LD to `Seo`; since `data` there is reactive (SvelteKit reuses the component across client-side navigation between posts), all per-post head values are `$derived`, not plain `const` - copy that pattern, not a `const`, if you add more post-derived head content.

## GitHub Pages deployment notes

- This repo is meant to be pushed as `irufano/irufano.github.io` - a user-page repo served from the domain root, so `vite.config.ts` has no `base` path set.
- If ever deployed as a project page (different repo name) instead, `paths.base` in `vite.config.ts` must be set to `/<repo-name>`, and `SITE_URL` in `src/lib/seo.ts` (plus the sitemap URL in `static/robots.txt`) must be updated to match.
- `static/.nojekyll` must stay present - GitHub Pages runs Jekyll by default, which ignores `_app/`-style underscore-prefixed folders that SvelteKit's build output relies on.
