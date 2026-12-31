<script lang="ts">
	import { clamp, lerp, short, smooth, type Cast } from './scene';

	let { cast, t }: { cast: Cast; t: number } = $props();

	const count = $derived(cast.entrants.length);
	const seats = $derived(
		cast.entrants.map((entrant, i) => {
			const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
			// A crowd stands in a zigzag, so neighbours overlap instead of lining up.
			const depth = count > 12 && i % 2 ? 0.68 : 1;
			return {
				...entrant,
				x: 320 + Math.cos(angle) * 250 * depth,
				y: 170 + Math.sin(angle) * 125 * depth
			};
		})
	);

	// A few laps (one for a crowd) plus the winner's seat, so the last pass always ends on the winner.
	const passes = $derived((1 - (1 - clamp(t / 0.84)) ** 2) * (count * (count > 12 ? 1 : 3) + cast.winner));
	const holder = $derived(Math.floor(passes + 1e-6) % count);
	const crowded = $derived(count > 12);
	// Back rows first; the holder is drawn last so it is never hidden.
	const order = $derived(
		[...seats.keys()].sort((a, b) => Number(a === holder) - Number(b === holder) || seats[a].y - seats[b].y)
	);
	const boom = $derived(clamp((t - 0.88) / 0.12));

	const bomb = $derived.by(() => {
		const from = seats[Math.floor(passes) % count];
		const to = seats[(Math.floor(passes) + 1) % count];
		const hop = smooth(passes % 1);
		return {
			x: lerp(from.x, to.x, hop),
			y: lerp(from.y, to.y, hop) - 34 - Math.sin(hop * Math.PI) * 30
		};
	});

	const star = (outer: number, inner: number) =>
		Array.from({ length: 24 }, (_, i) => {
			const r = i % 2 ? inner : outer;
			return `${Math.cos((i * Math.PI) / 12) * r},${Math.sin((i * Math.PI) / 12) * r}`;
		}).join(' ');
</script>

<rect width="640" height="360" fill="#1e1b4b" />
<ellipse cx="320" cy="190" rx="270" ry="140" fill="#312e81" />
<ellipse cx="320" cy="190" rx="170" ry="80" fill="#3730a3" />

{#each order as i (i)}
	{const seat = $derived(seats[i])}
	{const holding = $derived(i === holder && t > 0)}
	{const burnt = $derived(i === cast.winner && boom > 0)}
	<g transform="translate({seat.x} {seat.y + (holding && boom === 0 ? -5 : 0)})">
		<ellipse cy="24" rx="24" ry="6" fill="#000" opacity="0.3" />
		<circle r="22" fill={burnt ? '#374151' : seat.color} />
		<g stroke="#111827" stroke-width="2.5" stroke-linecap="round" fill="none">
			{#if burnt}
				<path d="M-11 -8l7 7m0 -7l-7 7M4 -8l7 7m0 -7l-7 7M-7 10q7 -6 14 0" stroke="#f9fafb" />
			{:else if holding}
				<circle cx="-7" cy="-4" r="4" fill="#fff" /><circle cx="7" cy="-4" r="4" fill="#fff" />
				<circle cy="9" r="4" />
			{:else}
				<path d="M-7 -5v3M7 -5v3M-7 7q7 6 14 0" />
			{/if}
		</g>
		<!-- In a crowd only the holder is named. -->
		{#if !crowded || holding}
			<rect x="-34" y="28" width="68" height="17" rx="4" fill={holding ? '#fde047' : '#fff'} />
			<text y="40" fill="#111827">{short(seat.name)}</text>
		{/if}
	</g>
{/each}

{#if boom === 0}
	<g transform="translate({bomb.x} {bomb.y}) scale({1 + t * 0.25 * Math.abs(Math.sin(t * t * 60))})">
		<circle r="15" fill="#111827" stroke="#f9fafb" stroke-width="1.5" />
		<circle cx="-5" cy="-5" r="4" fill="#fff" opacity="0.35" />
		<rect x="3" y="-19" width="9" height="7" fill="#6b7280" transform="rotate(30 7 -15)" />
		<path d="M10 -18q6 -10 14 -5" fill="none" stroke="#d6a65c" stroke-width="2.5" />
		<polygon points={star(8 + 3 * Math.sin(t * 300), 3)} transform="translate(24 -23)" fill="#fde047" />
	</g>
{:else}
	{const seat = $derived(seats[cast.winner])}
	<g transform="translate({seat.x} {seat.y - 30}) scale({0.3 + smooth(boom) * 0.9})" opacity={1 - boom * 0.25}>
		<polygon points={star(56, 28)} fill="#fb923c" />
		<polygon points={star(36, 18)} fill="#fde047" />
		<text class="big" y="6" fill="#991b1b">BOOM!</text>
	</g>
{/if}

