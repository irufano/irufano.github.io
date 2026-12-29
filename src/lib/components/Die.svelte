<script lang="ts">
	let { sides, value }: { sides: number; value: number } = $props();

	// d6 cube: face order is front, right, top, bottom, left, back.
	const FACES = [
		{ place: '', normal: [0, 0, 1], pips: [4] },
		{ place: 'rotateY(90deg)', normal: [1, 0, 0], pips: [0, 8] },
		{ place: 'rotateX(90deg)', normal: [0, -1, 0], pips: [0, 4, 8] },
		{ place: 'rotateX(-90deg)', normal: [0, 1, 0], pips: [0, 2, 6, 8] },
		{ place: 'rotateY(-90deg)', normal: [-1, 0, 0], pips: [0, 2, 4, 6, 8] },
		{ place: 'rotateY(180deg)', normal: [0, 0, -1], pips: [0, 2, 3, 5, 6, 8] }
	];
	// Planes through the middle that close the gaps left by the rounded corners.
	const CORE = ['', 'rotateY(90deg)', 'rotateX(90deg)'];
	// Rotation that brings the face for value n (index n - 1) to the front.
	const FRONT = [
		[0, 0],
		[0, -90],
		[-90, 0],
		[90, 0],
		[0, 90],
		[0, 180]
	];

	// Outline and facet lines of the other dice, in a 100x100 box.
	const SHAPES: Record<number, { outline: string; facets: string; textY: number }> = {
		4: { outline: '50,6 96,88 4,88', facets: 'M50 6V40M4 88L30 72M96 88L70 72', textY: 62 },
		8: { outline: '50,3 93,50 50,97 7,50', facets: 'M7 50L50 72L93 50M50 72V97', textY: 46 },
		10: { outline: '50,4 95,42 50,96 5,42', facets: 'M5 42L28 58L50 68L72 58L95 42M50 68V96', textY: 42 },
		12: {
			outline: '50,3 95,36 78,90 22,90 5,36',
			facets: 'M50 3V18M95 36L80 42M78 90L68 77M22 90L32 77M5 36L20 42',
			textY: 50
		},
		20: {
			outline: '50,3 91,27 91,73 50,97 9,73 9,27',
			facets: 'M50 20L80 68H20ZM50 3V20M91 73L80 68M9 73L20 68M50 97L20 68M50 97L80 68',
			textY: 52
		}
	};

	// Light from the upper front: how much of it a face gets once the cube has landed.
	function light([x, y, z]: number[], value: number): number {
		const [rx, ry] = FRONT[value - 1].map((deg) => (deg * Math.PI) / 180);
		const depth = z * Math.cos(ry) - x * Math.sin(ry);
		const up = y * Math.cos(rx) - depth * Math.sin(rx);
		const front = y * Math.sin(rx) + depth * Math.cos(rx);
		return Math.max(0, -0.8 * up + 0.5 * front);
	}

	const shape = $derived(SHAPES[sides] ?? SHAPES[10]);
</script>

<div class="die" aria-hidden="true">
	{#if sides === 6}
		<div class="tilt">
			<div class="cube" style:--rx="{FRONT[value - 1][0]}deg" style:--ry="{FRONT[value - 1][1]}deg">
				{#each CORE as place (place)}
					<div class="core" style:transform={place}></div>
				{/each}
				{#each FACES as face, i (i)}
					<div class="face" style:transform="{face.place} translateZ(32px)" style:--light="{8 + 30 * light(face.normal, value)}%">
						{#each face.pips as pip (pip)}
							<span class="pip" style:grid-area="{Math.floor(pip / 3) + 1} / {(pip % 3) + 1}"></span>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	{:else}
		<svg viewBox="0 0 100 100" class="poly">
			<polygon points={shape.outline} />
			<path d={shape.facets} />
			<text x="50" y={shape.textY}>{value}</text>
		</svg>
	{/if}
</div>

<style>
	.die {
		width: 64px;
		height: 64px;
		perspective: 600px;
	}
	.tilt,
	.cube {
		position: relative;
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
	}
	.tilt {
		transform: rotateX(-20deg) rotateY(-24deg);
	}
	.cube {
		transform: rotateX(var(--rx)) rotateY(var(--ry));
	}
	.core {
		position: absolute;
		inset: 1px;
		border-radius: 8px;
		background: color-mix(in srgb, var(--color-accent) 35%, var(--color-bg-alt));
	}
	.face {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template: repeat(3, 1fr) / repeat(3, 1fr);
		place-items: center;
		padding: 8px;
		border: 1px solid color-mix(in srgb, var(--color-accent) 70%, transparent);
		border-radius: 12px;
		background: linear-gradient(
			145deg,
			color-mix(in srgb, var(--color-accent) calc(var(--light) + 8%), var(--color-bg-alt)),
			color-mix(in srgb, var(--color-accent) var(--light), var(--color-bg-alt))
		);
		backface-visibility: hidden;
	}
	.pip {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-accent);
		box-shadow: inset 0 2px 3px color-mix(in srgb, var(--color-bg) 55%, transparent);
	}
	.poly {
		width: 100%;
		height: 100%;
		overflow: visible;
		stroke: var(--color-accent);
		stroke-linejoin: round;
	}
	.poly polygon {
		fill: color-mix(in srgb, var(--color-accent) 14%, var(--color-bg-alt));
		stroke-width: 3;
	}
	.poly path {
		fill: none;
		stroke-width: 1.5;
		opacity: 0.5;
	}
	.poly text {
		fill: var(--color-accent);
		stroke: none;
		font: 700 24px var(--font-mono);
		text-anchor: middle;
		dominant-baseline: central;
	}
	@media (prefers-reduced-motion: no-preference) {
		.cube {
			animation: tumble 1.4s cubic-bezier(0.16, 0.7, 0.2, 1);
		}
		.poly {
			animation: spin 1.4s cubic-bezier(0.16, 0.7, 0.2, 1);
		}
	}
	@keyframes tumble {
		from {
			transform: rotateX(calc(var(--rx) - 720deg)) rotateY(calc(var(--ry) - 450deg));
		}
	}
	@keyframes spin {
		from {
			transform: rotate(-540deg) scale(0.8);
		}
	}
</style>
