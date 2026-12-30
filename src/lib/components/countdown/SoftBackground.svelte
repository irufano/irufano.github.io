<!-- One background animation of the "soft" countdown style. -->
<script lang="ts">
	import objects from './soft-objects.svg?raw';

	let { animation }: { animation: string } = $props();

	// where each patch of light sits (%), and its colour
	const GLOWS = [
		{ x: 15, y: 20, color: '#6660ea' },
		{ x: 85, y: 25, color: '#f4bcc2' },
		{ x: 70, y: 85, color: '#6cb5a3' },
		{ x: 20, y: 80, color: '#f5bd3a' }
	];
	// fixed numbers, so no reshuffle
	const BUBBLES = Array.from({ length: 16 }, (_, i) => ({
		left: (i * 61 + 7) % 100,
		size: 2 + ((i * 5) % 7),
		seconds: 18 + ((i * 7) % 14),
		delay: (i * 11) % 30
	}));

	// the material's drawings, rising: column (%), starting height (%), width (rem), lean (deg)
	const SHAPES = [
		{ name: 'a-label', x: 4, y: 6, size: 10, lean: -8 },
		{ name: 'apple', x: 24, y: 24, size: 4, lean: 10 },
		{ name: 'a-machine', x: 36, y: 4, size: 9, lean: 6 },
		{ name: 'a-data', x: 62, y: 14, size: 10, lean: -6 },
		{ name: 'orange', x: 56, y: 34, size: 4, lean: -12 },
		{ name: 'a-reward', x: 83, y: 6, size: 10, lean: 9 },
		{ name: 'a-groups', x: 87, y: 38, size: 9, lean: -7 },
		{ name: 'a-chart', x: 6, y: 40, size: 9, lean: 7 },
		{ name: 'a-answer', x: 12, y: 72, size: 10, lean: -5 },
		{ name: 'orange', x: 31, y: 60, size: 3.5, lean: 8 },
		{ name: 'a-bias', x: 41, y: 77, size: 10, lean: 5 },
		{ name: 'a-rules', x: 66, y: 68, size: 9, lean: -9 },
		{ name: 'apple', x: 77, y: 57, size: 4, lean: -8 },
		{ name: 'a-ask', x: 86, y: 75, size: 9, lean: 8 }
	];
</script>

{#if animation === 'blobs'}
	{#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
		<span class="blob" style={`--i:${i}`}></span>
	{/each}
{:else if animation === 'waves'}
	<div class="wave top"></div>
	<div class="wave bottom back"></div>
	<div class="wave bottom"></div>
{:else if animation === 'glow'}
	{#each GLOWS as glow, i (i)}
		<span class="glow" style={`left:${glow.x}%; top:${glow.y}%; --color:${glow.color}; --i:${i}`}></span>
	{/each}
{:else if animation === 'shapes'}
	<!-- eslint-disable-next-line svelte/no-at-html-tags - our own file, bundled at build -->
	{@html objects}
	{#each SHAPES as shape, i (i)}
		<svg
			class="shape"
			viewBox={shape.name.startsWith('a-') ? '0 0 160 130' : '0 0 80 80'}
			style={`left:${shape.x}%; width:${shape.size}rem; --lean:${shape.lean}deg; animation-duration:${20 + (i % 5) * 3}s; animation-delay:-${(20 + (i % 5) * 3) * (1 - shape.y / 100)}s`}
		>
			<use href={`#cd-${shape.name}`} />
		</svg>
	{/each}
{:else}
	{#each BUBBLES as bubble, i (i)}
		<span
			class="bubble"
			style={`left:${bubble.left}%; width:${bubble.size}rem; height:${bubble.size}rem; animation-duration:${bubble.seconds}s; animation-delay:-${bubble.delay}s`}
		></span>
	{/each}
{/if}

<style>
	span,
	.wave {
		position: absolute;
	}

	.blob {
		--size: calc(7rem + var(--i) * 1.75rem);
		top: calc((var(--i) * 41%) - (var(--i) / 3) * 12%);
		left: calc(var(--i) * 15% - 4%);
		width: var(--size);
		height: var(--size);
		border-radius: 42%;
		background: #e6e6f7;
		animation: blob calc(9s + var(--i) * 1.3s) ease-in-out infinite alternate;
	}
	.blob:nth-child(3n + 2) {
		background: #6cb5a340;
	}
	.blob:nth-child(3n) {
		background: #f5bd3a40;
	}
	.blob:nth-child(2) { top: 68%; }
	.blob:nth-child(3) { top: 8%; }
	.blob:nth-child(4) { top: 78%; }
	.blob:nth-child(5) { top: 44%; }
	.blob:nth-child(6) { top: 2%; }
	.blob:nth-child(7) { top: 62%; }
	@keyframes blob {
		to {
			translate: 3rem -4rem;
			rotate: 70deg;
		}
	}

	/* the purple tab of the material's rail, as a tide */
	.wave {
		left: -480px;
		right: 0;
		height: 90px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 90' preserveAspectRatio='none'%3E%3Cpath fill='%236660ea' d='M0 40C120 -10 120 90 240 40S360 -10 480 40V90H0z'/%3E%3C/svg%3E")
			0 0 / 480px 100% repeat-x;
		animation: wave 9s linear infinite;
	}
	.wave.bottom {
		bottom: 0;
	}
	.wave.back {
		height: 130px;
		opacity: 0.3;
		animation-duration: 14s;
		animation-direction: reverse;
	}
	.wave.top {
		top: 0;
		height: 60px;
		scale: 1 -1;
		opacity: 0.5;
		animation-duration: 12s;
	}
	@keyframes wave {
		to {
			translate: 480px 0;
		}
	}

	/* a gradient that fades out is as soft as a blur, and far cheaper to move */
	.glow {
		width: 70vmax;
		height: 70vmax;
		margin: -35vmax;
		border-radius: 50%;
		background: radial-gradient(closest-side, var(--color), transparent);
		opacity: 0.3;
		animation: glow calc(14s + var(--i) * 3s) ease-in-out infinite alternate;
	}
	@keyframes glow {
		to {
			translate: calc((var(--i) - 1.5) * -8vw) calc((1.5 - var(--i)) * 6vh);
			scale: 1.25;
		}
	}

	.bubble {
		top: 100%;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #ffffff, #6660ea1f 70%);
		animation: bubble linear infinite;
	}
	@keyframes bubble {
		50% {
			translate: 2rem -55vh;
		}
		to {
			translate: 0 calc(-100vh - 10rem);
		}
	}

	/* rising as the bubbles do, tilting from side to side on the way */
	.shape {
		position: absolute;
		top: 100%;
		animation: shape linear infinite;
	}
	@keyframes shape {
		from {
			rotate: var(--lean);
		}
		50% {
			translate: 2rem -55vh;
			rotate: calc(var(--lean) * -1);
		}
		to {
			translate: 0 calc(-100vh - 10rem);
			rotate: var(--lean);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.blob,
		.wave,
		.glow,
		.bubble,
		.shape {
			animation: none;
		}
		.bubble,
		.shape {
			display: none;
		}
	}
</style>
