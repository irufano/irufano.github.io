<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';

	let {
		value = $bindable(),
		name,
		...rest
	}: Omit<HTMLInputAttributes, 'class' | 'type' | 'value'> & {
		value: string;
		/** What the field holds, for the show/hide button, such as "password". */
		name: string;
	} = $props();

	let visible = $state(false);
</script>

<div class="relative mt-2">
	<input
		{...rest}
		type={visible ? 'text' : 'password'}
		bind:value
		autocomplete="off"
		spellcheck="false"
		class="block h-11 w-full rounded-none border border-border bg-bg-alt pr-11 pl-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
	/>
	<button
		type="button"
		onclick={() => (visible = !visible)}
		aria-label={`${visible ? 'Hide' : 'Show'} ${name}`}
		class="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer p-1.5 text-fg-muted transition hover:text-fg"
	>
		{#if visible}
			<EyeOff class="h-4 w-4" />
		{:else}
			<Eye class="h-4 w-4" />
		{/if}
	</button>
</div>
