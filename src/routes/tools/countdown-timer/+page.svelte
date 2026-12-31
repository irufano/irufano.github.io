<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { countdown, parseRedirectUrl } from '#lib/state/countdown-timer.svelte.ts';
	import CountdownOverlay from '#lib/components/countdown/CountdownOverlay.svelte';
	import CountdownSettings from '#lib/components/countdown/CountdownSettings.svelte';

	const title = 'Countdown Timer - Tools - irufano';
	const description =
		'A full-screen countdown timer with YouTube music, spectrum and background animations, and a choice of position, font and style.';

	let counting = $state(false);
	const stop = () => (counting = false);

	function done() {
		const url = parseRedirectUrl(countdown.countdownRedirectUrl);
		// the last frame stays up until the next page is there
		if (url) location.assign(url);
		else stop();
	}
</script>

<Seo {title} {description} path="/tools/countdown-timer" />

<h1 class="sr-only">Countdown Timer</h1>

<!-- coming back after a redirect may restore the page as it was left: still counting -->
<svelte:window onpageshow={(e) => e.persisted && stop()} />

<CountdownSettings redirect onstart={() => (counting = true)} />

{#if counting}
	<CountdownOverlay ondone={done} oncancel={stop} />
{/if}
