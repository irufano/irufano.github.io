<script lang="ts">
	import {
		absoluteUrl,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_ALT,
		DEFAULT_OG_IMAGE_SIZE,
		SITE_NAME
	} from '#lib/seo.ts';

	interface Props {
		title: string;
		description: string;
		/** Root-relative path of this page, used for the canonical URL. */
		path: string;
		/** Absolute URL of the preview image; the site card when the page has none. */
		image?: string;
		/** Present on posts only: switches the page to `og:type` article. */
		article?: { publishedTime?: string; author: string; tags: string[] };
		jsonLd?: Record<string, unknown>;
	}

	let { title, description, path, image, article, jsonLd }: Props = $props();

	const url = $derived(absoluteUrl(path));
	const ogImage = $derived(image ?? DEFAULT_OG_IMAGE);
	const imageAlt = $derived(image ? title : DEFAULT_OG_IMAGE_ALT);
	const jsonLdScript = $derived(
		jsonLd
			? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}<\/script>`
			: ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />

	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if !image}
		<meta property="og:image:width" content={String(DEFAULT_OG_IMAGE_SIZE.width)} />
		<meta property="og:image:height" content={String(DEFAULT_OG_IMAGE_SIZE.height)} />
	{/if}

	{#if article}
		{#if article.publishedTime}
			<meta property="article:published_time" content={article.publishedTime} />
		{/if}
		<meta property="article:author" content={article.author} />
		{#each article.tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{@html jsonLdScript}
</svelte:head>
