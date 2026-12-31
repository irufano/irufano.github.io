<script lang="ts">
	import { clamp, lerp, short, smooth, type Cast } from './scene';

	let { cast, t }: { cast: Cast; t: number } = $props();

	const HOOK_X = 320;
	const WATER = 104;
	// Start and end of each act, as shares of the run.
	const CAST = 0.1;
	const TEASE_FROM = 0.13;
	const TEASE_TO = 0.52;
	const BITE = 0.62;
	const LEAP = 0.86;
	const LANDED = 0.94;

	const count = $derived(cast.entrants.length);
	const size = $derived(count > 16 ? 0.75 : count > 8 ? 0.88 : 1);

	const school = $derived(
		cast.entrants.map((entrant, i) => {
			const speed = 10 + entrant.seed * 10;
			const phase = entrant.seed * 20 + i * 2.4;
			const amp = 90 + (i % 3) * 45;
			const home = 320 + (i % 2 ? 1 : -1) * (i % 4) * 40;
			const depth = count === 1 ? 230 : 150 + (i * 180) / (count - 1);
			return {
				...entrant,
				x: home + Math.sin(t * speed + phase) * amp,
				y: depth + Math.sin(t * speed * 1.7 + phase) * 5,
				depth,
				flip: Math.cos(t * speed + phase) < 0 ? -1 : 1,
				wag: Math.sin(t * 190 + i * 2) * 14
			};
		})
	);

	// Three to six visits by other fish that sniff at the hook and swim off, so an early
	// visitor proves nothing. With few rivals, the same fish come back.
	const visits = $derived.by(() => {
		if (count < 2) return [];
		const rivals = [...cast.entrants.keys()]
			.filter((i) => i !== cast.winner)
			.sort((a, b) => cast.entrants[a].seed - cast.entrants[b].seed);
		const total = 3 + Math.floor(cast.entrants[cast.winner].seed * 4);
		const step = (TEASE_TO - TEASE_FROM) / (total + 0.25);
		return Array.from({ length: total }, (_, k) => ({
			fish: rivals[k % rivals.length],
			from: TEASE_FROM + k * step,
			to: TEASE_FROM + (k + 1.25) * step
		}));
	});

	// 0 while fish `i` swims freely, 1 while it is at the hook.
	const interest = (i: number) =>
		Math.max(
			0,
			...visits.map(({ fish, from, to }) => {
				const u = (t - from) / (to - from);
				return fish !== i || u <= 0 || u >= 1
					? 0
					: smooth(clamp(u / 0.45)) * (1 - smooth(clamp((u - 0.7) / 0.3)));
			})
		);

	const approach = $derived(smooth(clamp((t - 0.5) / (BITE - 0.5))));
	const fight = $derived(clamp((t - BITE) / (LEAP - BITE)));
	const leap = $derived(clamp((t - LEAP) / (LANDED - LEAP)));
	const landed = $derived(clamp((t - LANDED) / (1 - LANDED)));

	const fish = $derived(
		school.map((f, i) => {
			if (i === cast.winner) {
				const side = f.seed < 0.5 ? -1 : 1;
				const lure = HOOK_X + side * 36 * size;
				let { x, y, flip } = f;
				let angle = 0;
				let wag = f.wag;
				if (t >= BITE) {
					// Surges back down twice on the way up, swinging less as it tires.
					const climb = clamp(0.6 * fight + 0.4 * fight ** 2 - 0.2 * Math.sin(2 * Math.PI * fight) ** 2);
					x = HOOK_X + Math.sin(fight * 19) * 80 * (1 - fight);
					y = lerp(f.depth, WATER + 14, climb);
					flip = Math.cos(fight * 19) < 0 ? -1 : 1;
					angle = -flip * (20 + 30 * fight);
					wag *= 2.2;
					if (t >= LEAP) {
						x = lerp(HOOK_X, 352, smooth(leap));
						y = lerp(WATER + 14, 74, leap) - Math.sin(Math.PI * leap) * 52;
						flip = 1;
						angle = lerp(-50, -450, smooth(leap));
					}
				} else if (approach > 0) {
					x = lerp(f.x, lure, approach);
					y = lerp(f.y, f.depth, approach);
					flip = approach > 0.6 ? -side : f.flip;
				}
				return { ...f, x, y, flip, angle, wag };
			}
			const near = interest(i);
			const side = f.seed < 0.5 ? -1 : 1;
			const nibble = near > 0.9 ? Math.sin(t * 420) * 4 : 0;
			return {
				...f,
				x: lerp(f.x, HOOK_X + side * (38 * size + nibble), near),
				y: lerp(f.y, f.depth, near),
				flip: near > 0.3 ? -side : f.flip,
				angle: 0,
				near
			};
		})
	);

	// The angler's rod bends while the fish pulls.
	const bend = $derived(
		t < BITE ? 0 : t < LEAP ? 0.6 + 0.4 * Math.abs(Math.sin(fight * 14)) : 1 - leap
	);
	const tip = $derived({ x: HOOK_X - bend * 14, y: 28 + bend * 26 });
	const rock = $derived(t >= BITE && t < LANDED ? Math.sin(t * 260) * 4 * bend : Math.sin(t * 40) * 1.5);

	// The hook flies out, sinks, then waits at the depth of whoever is interested.
	const hook = $derived.by(() => {
		const winner = fish[cast.winner];
		if (t >= BITE) {
			// The line ends at the fish's mouth.
			const reach = 36 * size * winner.flip;
			const angle = (winner.angle * Math.PI) / 180;
			return { x: winner.x + reach * Math.cos(angle), y: winner.y + reach * Math.sin(angle) };
		}
		if (t < CAST) {
			const u = clamp(t / CAST);
			return { x: lerp(232, HOOK_X, u), y: lerp(20, WATER, u * u) - Math.sin(Math.PI * u) * 24 };
		}
		const stops = [
			...visits.map(({ fish, from }) => ({ at: from, y: school[fish].depth })),
			{ at: 0.5, y: school[cast.winner].depth }
		];
		let y = lerp(WATER, WATER + 56, smooth(clamp((t - CAST) / 0.05)));
		for (const stop of stops) y = lerp(y, stop.y, smooth(clamp((t - stop.at) / 0.035)));
		return { x: HOOK_X, y: y + (visits.some((v) => interest(v.fish) > 0.9) ? Math.sin(t * 420) * 3 : 0) };
	});

	// Whoever is at the hook swims in front of the others.
	const order = $derived.by(() => {
		const front = [...new Set(visits.map((v) => v.fish))].filter((i) => interest(i) > 0);
		if (approach > 0) front.push(cast.winner);
		return [...[...fish.keys()].filter((i) => !front.includes(i)), ...front];
	});

	const shake = $derived.by(() => {
		const force = t >= BITE && t < LANDED ? 3 * bend + 5 * (1 - clamp((t - BITE) / 0.05)) : 0;
		return { x: Math.sin(t * 900) * force, y: Math.cos(t * 1100) * force };
	});

	const splashes = $derived([
		{ at: CAST, x: HOOK_X, power: 0.5 },
		{ at: LEAP, x: HOOK_X, power: 1.4 }
	]);
</script>

<defs>
	<linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
		<stop offset="0" stop-color="#7dd3fc" />
		<stop offset="1" stop-color="#fef3c7" />
	</linearGradient>
	<linearGradient id="fs-water" x1="0" y1="0" x2="0" y2="1">
		<stop offset="0" stop-color="#0ea5e9" />
		<stop offset="0.45" stop-color="#0369a1" />
		<stop offset="1" stop-color="#082f49" />
	</linearGradient>
	<!-- Light on the back, shadow under the belly, laid over each fish color. -->
	<linearGradient id="fs-scale" x1="0" y1="0" x2="0" y2="1">
		<stop offset="0" stop-color="#000" stop-opacity="0.3" />
		<stop offset="0.35" stop-color="#fff" stop-opacity="0.25" />
		<stop offset="0.7" stop-color="#fff" stop-opacity="0.5" />
		<stop offset="1" stop-color="#000" stop-opacity="0.15" />
	</linearGradient>
</defs>

{#snippet swimmer(f: { name: string; color: string; x: number; y: number; flip: number; wag: number }, angle: number)}
	<g transform="translate({f.x} {f.y}) rotate({angle}) scale({size})">
		<g transform="scale({f.flip} 1)">
			<g transform="rotate({f.wag} -30 0)">
				<path d="M-30 0C-40 -5 -46 -14 -54 -17C-50 -6 -50 6 -54 17C-46 14 -40 5 -30 0Z" fill={f.color} />
				<path d="M-34 0L-50 -10M-34 0L-51 0M-34 0L-50 10" stroke="#000" stroke-width="0.8" opacity="0.3" />
			</g>
			<path d="M-14 -13C-8 -25 8 -25 16 -13Z" fill={f.color} />
			<path d="M-4 13C-2 22 8 22 10 13Z" fill={f.color} />
			<path d="M38 1C30 -13 12 -17 -6 -15C-20 -13 -28 -5 -34 -2V3C-28 6 -20 14 -6 15C12 17 30 12 38 1Z" fill={f.color} />
			<path d="M38 1C30 -13 12 -17 -6 -15C-20 -13 -28 -5 -34 -2V3C-28 6 -20 14 -6 15C12 17 30 12 38 1Z" fill="url(#fs-scale)" />
			<path d="M16 -12Q10 0 16 12M-22 -5q5 5 0 10M-15 -8q6 8 0 16" fill="none" stroke="#000" stroke-width="0.8" opacity="0.25" />
			<path d="M12 4C6 6 4 12 2 14C9 13 13 9 12 4Z" fill="#000" opacity="0.25" />
			<circle cx="26" cy="-4" r="5" fill="#fff" />
			<circle cx="27.5" cy="-4" r="2.8" fill="#0f172a" />
			<circle cx="28.5" cy="-5" r="0.9" fill="#fff" />
			<path d="M38 1Q33 3 30 6" fill="none" stroke="#000" stroke-width="1.2" opacity="0.5" />
		</g>
		<text x={-4 * f.flip} y="4" fill="#0f172a">{short(f.name, 7)}</text>
	</g>
{/snippet}

<g transform="translate({shake.x} {shake.y})">
	<rect x="-10" y="-10" width="660" height="120" fill="url(#fs-sky)" />
	<circle cx="66" cy="40" r="21" fill="#fde047" />
	<circle cx="66" cy="40" r="30" fill="#fde047" opacity="0.3" />
	<path d="M0 104L70 66L130 104ZM90 104L170 80L240 104ZM450 104L540 58L640 104Z" fill="#38bdf8" opacity="0.5" />

	<rect x="-10" y={WATER} width="660" height="270" fill="url(#fs-water)" />
	{#each [60, 190, 420, 540] as x, i (x)}
		<path d="M{x} {WATER}h34l{40 + Math.sin(t * 20 + i) * 16} 256h-70Z" fill="#fff" opacity="0.05" />
	{/each}
	<path d="M-10 370V338q40 -18 90 0t110 4t130 -2t150 6t180 -10V370Z" fill="#a16207" />
	<path d="M70 350a14 8 0 1 0 28 0a14 8 0 1 0 -28 0M410 353a20 10 0 1 0 40 0a20 10 0 1 0 -40 0" fill="#78716c" />
	{#each [30, 52, 140, 500, 588, 614] as x, i (x)}
		<path d="M{x} 348q{Math.sin(t * 30 + i) * 13} -22 0 -42q{Math.sin(t * 30 + i + 2) * 12} -16 0 -{22 + (i % 3) * 10}" fill="none" stroke={i % 2 ? '#15803d' : '#22c55e'} stroke-width="5" stroke-linecap="round" />
	{/each}
	{#each Array.from({ length: 14 }, (_, i) => i) as i (i)}
		<circle
			cx={(i * 157) % 640 + Math.sin(t * 50 + i) * 6}
			cy={340 - ((t * (260 + (i % 4) * 90) + i * 47) % 225)}
			r={1.5 + (i % 3)}
			fill="none"
			stroke="#e0f2fe"
			opacity="0.5"
		/>
	{/each}

	<!-- Boat and angler -->
	<g transform="rotate({rock} 248 100)">
		<path d="M184 86H312L292 112H204Z" fill="#92400e" />
		<rect x="184" y="83" width="128" height="7" rx="2" fill="#b45309" />
		<path d="M200 98H298" stroke="#78350f" stroke-width="1.5" />
		<g transform="rotate({-12 * bend} 244 88)">
			<rect x="234" y="56" width="20" height="30" rx="7" fill="#ef4444" />
			<circle cx="244" cy="46" r="11" fill="#f1c27d" />
			<path d="M226 42Q244 22 262 42Z" fill="#ca8a04" />
			{#if t >= BITE && t < LANDED}
				<path d="M237 45l5 2m10 -2l-5 2M239 53h10" stroke="#1f2937" stroke-width="1.6" />
			{:else}
				<path d="M240 45v2m9 -2v2M240 51q4 4 8 0" fill="none" stroke="#1f2937" stroke-width="1.6" />
			{/if}
			<path d="M250 66L262 68" stroke="#f1c27d" stroke-width="5" stroke-linecap="round" />
		</g>
		<path d="M258 68Q{(258 + tip.x) / 2 + 4} {26 - bend * 14} {tip.x} {tip.y}" fill="none" stroke="#44403c" stroke-width="3" stroke-linecap="round" />
	</g>
	<path d="M-10 {WATER}q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" transform="translate({(t * 300) % 40 - 40} 0)" fill="none" stroke="#e0f2fe" stroke-width="3" />

	<!-- The line turns red under strain. -->
	<path
		d="M{tip.x} {tip.y}Q{(tip.x + hook.x) / 2 + (t < BITE ? 8 : 0)} {(tip.y + hook.y) / 2} {hook.x} {hook.y}"
		fill="none"
		stroke={bend > 0.85 && t < LEAP ? '#f87171' : '#f8fafc'}
		stroke-width="1.5"
	/>
	{#if t < BITE}
		<path d="M{hook.x} {hook.y}v8a5 5 0 0 1 -10 0l3 2" fill="none" stroke="#e5e7eb" stroke-width="2.2" />
		<circle cx={hook.x - 6} cy={hook.y + 11} r="3.5" fill="#f472b6" />
	{/if}

	{#each order as i (i)}
		{@render swimmer(fish[i], fish[i].angle)}
	{/each}

	{#each splashes as splash (splash.at)}
		{const u = $derived((t - splash.at) / 0.08)}
		{#if u > 0 && u < 1}
			<ellipse cx={splash.x} cy={WATER} rx={10 + u * 60 * splash.power} ry={2 + u * 8 * splash.power} fill="none" stroke="#fff" stroke-width={3 * (1 - u)} />
			{#each [-3, -2, -1, 1, 2, 3] as k (k)}
				<circle cx={splash.x + k * u * 22 * splash.power} cy={WATER - Math.sin(Math.PI * u) * (52 - Math.abs(k) * 9) * splash.power} r={4 * (1 - u * 0.6) * splash.power} fill="#e0f2fe" />
			{/each}
		{/if}
	{/each}
</g>

{#if t >= 0.53 && t < BITE}
	<text class="big" x={HOOK_X} y="132" fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 240)}>. . .</text>
{:else if t >= BITE && t < BITE + 0.07}
	<g transform="translate({HOOK_X} 150) scale({1 + (1 - clamp((t - BITE) / 0.07)) * 0.8})">
		<text class="huge" fill="#fde047" stroke="#7c2d12" stroke-width="2">STRIKE!</text>
	</g>
{/if}

{#if landed > 0}
	{const winner = $derived(cast.entrants[cast.winner])}
	<g transform="translate(320 318) scale({smooth(clamp(landed * 2))})">
		<rect x="-150" y="-24" width="300" height="42" rx="8" fill="#0f172a" stroke={winner.color} stroke-width="3" />
		<text class="big" y="4" fill="#fff">🎣 {short(winner.name, 18)} is caught!</text>
	</g>
{/if}
