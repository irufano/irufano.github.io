<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import ToolButton from './ToolButton.svelte';

	let { text, label }: { text: string; label?: string } = $props();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			// clipboard write denied or unavailable - ignore
			return;
		}
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<ToolButton onclick={copy} disabled={!text} aria-label={label}>
	{#if copied}
		<Check class="h-3.5 w-3.5 text-accent" />
		Copied
	{:else}
		<Copy class="h-3.5 w-3.5" />
		Copy
	{/if}
</ToolButton>
