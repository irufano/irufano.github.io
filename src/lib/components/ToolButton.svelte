<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let { children, ...rest }: Omit<HTMLButtonAttributes, 'class'> = $props();
</script>

<button
	type="button"
	{...rest}
	class="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted"
>
	{@render children?.()}
</button>
