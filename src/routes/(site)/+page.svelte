<script lang="ts">
	import Hero from '#lib/components/Hero.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE_NAME, SITE_URL } from '#lib/seo.ts';

	const title = "irufano - The Developer's Knowledge Hub";
	const description =
		'Developer notes, tutorials, and docs, plus a growing collection of client-side dev tools - JSON formatting, hashing, regex testing, and more.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		url: `${SITE_URL}/`,
		description
	};
</script>

<Seo {title} {description} path="/" {jsonLd} />

<Hero />
