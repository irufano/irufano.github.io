<script lang="ts">
	import { onMount } from 'svelte';

	let { id, value = $bindable() }: { id: string; value: string } = $props();

	// The full list depends on the browser, so it is not part of the prerendered page.
	let zones = $state(value && value !== 'UTC' ? [value] : []);

	onMount(() => {
		zones = Intl.supportedValuesOf('timeZone').filter((zone) => zone !== 'UTC');
	});
</script>

<label for={id} class="font-mono text-xs tracking-wide text-fg-muted uppercase">Time zone</label>
<select
	{id}
	bind:value
	class="mt-2 block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg focus:border-accent focus:outline-none"
>
	<option value="">Browser time zone</option>
	<option value="UTC">UTC</option>
	{#each zones as zone (zone)}
		<option value={zone}>{zone}</option>
	{/each}
</select>
