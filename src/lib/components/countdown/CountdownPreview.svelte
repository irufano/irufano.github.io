<!-- The countdown as it will look: the real screen at the window's size, scaled into this box. -->
<script lang="ts">
	import CountdownOverlay from './CountdownOverlay.svelte';

	let screenWidth = $state(0);
	let screenHeight = $state(0);
	let boxWidth = $state(0);
	let boxHeight = $state(0);

	const scale = $derived(
		screenWidth && screenHeight ? Math.min(boxWidth / screenWidth, boxHeight / screenHeight) : 0
	);
</script>

<svelte:window bind:innerWidth={screenWidth} bind:innerHeight={screenHeight} />

<div
	class="flex h-full w-full items-center justify-center overflow-hidden"
	bind:clientWidth={boxWidth}
	bind:clientHeight={boxHeight}
>
	{#if scale}
		<div
			class="relative shrink-0 overflow-hidden border border-border"
			style={`width:${screenWidth * scale}px; height:${screenHeight * scale}px`}
		>
			<!-- the transform is also what holds the screen's `fixed` position inside the box -->
			<div
				inert
				class="absolute top-0 left-0 origin-top-left"
				style={`width:${screenWidth}px; height:${screenHeight}px; transform:scale(${scale})`}
			>
				<CountdownOverlay preview />
			</div>
		</div>
	{/if}
</div>
