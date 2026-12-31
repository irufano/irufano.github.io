<script lang="ts">
	import { page } from '$app/state';
	import BorderGrid from '#lib/components/BorderGrid.svelte';
	import Navbar from '#lib/components/Navbar.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let isNotFound = $derived(page.status === 404);
	let title = $derived(isNotFound ? 'Page Not Found' : 'Something Went Wrong');
	// SvelteKit's own 404 message is just "Not Found", so use a friendlier one there
	let description = $derived(
		isNotFound
			? "The path you're looking for doesn't exist or was moved."
			: (page.error?.message ?? 'An unexpected error occurred. Please try again.')
	);

	const links = [
		{ label: 'Home', description: 'Back to home', href: '/' },
		{ label: 'Posts', description: 'Developer notes and docs', href: '/posts' },
		{ label: 'Materials', description: 'Interactive slides', href: '/materials' },
		{ label: 'Tools', description: 'Tools and utilities', href: '/tools' }
	];
</script>

<svelte:head>
	<title>{page.status} - {title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Navbar />
<main class="flex min-h-0 flex-1 flex-col">
	<BorderGrid {links}>
		{#snippet intro()}
			<span
				class="mx-auto mb-4 inline-flex w-fit items-center gap-2 border border-border px-3 py-1 font-mono text-xs text-fg-muted lg:mx-0"
			>
				<span class="h-1.5 w-1.5 rounded-full bg-accent"></span>
				Error {page.status}
			</span>

			<h1 class="font-mono text-3xl font-extrabold tracking-tight text-fg sm:text-5xl md:text-6xl">
				{#if isNotFound}
					Page Not <br />
					<span class="text-accent">Found</span>.
				{:else}
					Something <br />Went <span class="text-accent">Wrong</span>.
				{/if}
			</h1>

			<p class="mx-auto mt-4 max-w-xl font-mono text-sm font-light text-fg-muted lg:mx-0">
				{description}
			</p>
		{/snippet}

		{#snippet upper()}
			<p
				aria-hidden="true"
				class="text-center font-mono text-8xl font-extrabold tracking-tight text-accent"
			>
				{page.status}
			</p>
		{/snippet}

		{#snippet lower()}
			<div class="font-mono text-xs break-all text-fg-muted">
				<p class="text-fg"><span class="select-none text-accent">$</span> cd {page.url.pathname}</p>
				<p class="mt-1">
					{isNotFound ? 'cd: no such file or directory' : `exit status ${page.status}`}
				</p>
			</div>
		{/snippet}
	</BorderGrid>
</main>
<Footer />
