<!-- Opened in a frame by the materials toolbar (static/material-toolbar.js). -->
<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import CountdownOverlay from '#lib/components/countdown/CountdownOverlay.svelte';
	import CountdownSettings from '#lib/components/countdown/CountdownSettings.svelte';

	let counting = $state(false);

	// in the materials' frame the material stays visible behind the settings popup
	const embedded = window.parent !== window;

	$effect(() => {
		if (!embedded) return;
		document.documentElement.classList.add('countdown-embed');
		window.parent.postMessage('countdown:ready', location.origin);
		return () => document.documentElement.classList.remove('countdown-embed');
	});

	function close() {
		if (embedded) window.parent.postMessage('countdown:close', location.origin);
		else counting = false;
	}
</script>

<Seo title="Countdown - irufano" description="A full-screen countdown timer." path="/countdown" />
<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window onkeydown={(e) => e.key === 'Escape' && !counting && close()} />

{#if counting}
	<CountdownOverlay ondone={close} oncancel={close} />
{:else}
	<CountdownSettings onclose={close} onstart={() => (counting = true)} />
{/if}

<style>
	/* a frame is only see-through when nothing in it paints, and its colour scheme matches */
	:global(html.countdown-embed) {
		/* over the theme's own `:root[data-theme]` rule */
		color-scheme: normal !important;
	}
	:global(html.countdown-embed :is(body, body > div > div)) {
		background: transparent;
	}
</style>
