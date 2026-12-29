<script lang="ts" generics="T extends string | number">
	let {
		label,
		options,
		value = $bindable(),
		disabled = false
	}: { label: string; options: { value: T; label: string }[]; value: T; disabled?: boolean } = $props();
</script>

<div class="inline-flex flex-wrap border border-border" role="group" aria-label={label}>
	{#each options as option (option.value)}
		<button
			type="button"
			{disabled}
			onclick={() => (value = option.value)}
			aria-pressed={value === option.value}
			class={`cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 border-l border-border px-3 py-1.5 font-mono text-xs tracking-wide uppercase transition first:border-l-0 ${
				value === option.value ? 'bg-accent text-bg' : 'text-fg-muted hover:text-fg'
			}`}
		>
			{option.label}
		</button>
	{/each}
</div>
