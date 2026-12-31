<script lang="ts">
	import Clipboard from '@lucide/svelte/icons/clipboard';
	import ToolButton from './ToolButton.svelte';

	let { onpaste }: { onpaste: (text: string) => void } = $props();

	async function paste() {
		try {
			onpaste(await navigator.clipboard.readText());
		} catch {
			// clipboard read denied or unavailable - ignore
		}
	}
</script>

<ToolButton onclick={paste}>
	<Clipboard class="h-3.5 w-3.5" />
	Paste
</ToolButton>
