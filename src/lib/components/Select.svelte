<!--
	A native select with its own chevron: the browser's arrow sits against the right edge and can't
	be moved. `class` styles the select, `wrapperClass` places the box around both.
-->
<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	let {
		value = $bindable(),
		class: selectClass = '',
		wrapperClass = '',
		children,
		...rest
	}: HTMLSelectAttributes & { wrapperClass?: string } = $props();
</script>

<span class={`relative block ${wrapperClass}`}>
	<select bind:value class={`cursor-pointer appearance-none pr-9 ${selectClass}`} {...rest}>
		{@render children?.()}
	</select>
	<ChevronDown
		aria-hidden="true"
		class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
	/>
</span>
