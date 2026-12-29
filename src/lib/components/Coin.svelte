<script lang="ts">
	// Discs stacked between the two faces to give the coin its thickness.
	const RIM = [-3, -2, -1, 0, 1, 2, 3];

	let { heads }: { heads: boolean } = $props();
</script>

<div class="scene" aria-hidden="true">
	<div class="tilt">
		<div class="coin" style:--turn={heads ? '0deg' : '180deg'}>
			{#each RIM as depth (depth)}
				<div class="rim" style:transform="translateZ({depth}px)"></div>
			{/each}
			<div class="face">H</div>
			<div class="face tails">T</div>
		</div>
	</div>
</div>

<style>
	.scene {
		width: 64px;
		height: 64px;
		perspective: 600px;
	}
	.tilt,
	.coin {
		position: relative;
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
	}
	.tilt {
		transform: rotateX(-14deg) rotateY(-22deg);
	}
	.coin {
		transform: rotateX(var(--turn));
	}
	.rim {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--color-accent) 55%, var(--color-bg-alt));
	}
	.face {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2px solid var(--color-accent);
		border-radius: 50%;
		background: radial-gradient(
			circle at 32% 28%,
			color-mix(in srgb, var(--color-accent) 45%, var(--color-bg-alt)),
			color-mix(in srgb, var(--color-accent) 14%, var(--color-bg-alt)) 75%
		);
		box-shadow:
			inset 0 0 0 4px var(--color-bg-alt),
			inset 0 0 0 5px var(--color-accent);
		color: var(--color-accent);
		font: 700 24px var(--font-mono);
		backface-visibility: hidden;
		transform: translateZ(4px);
	}
	.tails {
		background: radial-gradient(
			circle at 32% 28%,
			color-mix(in srgb, var(--color-accent) 70%, white),
			var(--color-accent) 70%
		);
		color: var(--color-bg-alt);
		transform: rotateX(180deg) translateZ(4px);
	}
	@media (prefers-reduced-motion: no-preference) {
		.coin {
			animation: flip 1.4s cubic-bezier(0.2, 0.6, 0.25, 1);
		}
	}
	@keyframes flip {
		from {
			transform: rotateX(calc(var(--turn) - 1800deg));
		}
	}
</style>
