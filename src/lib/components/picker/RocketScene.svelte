<script lang="ts">
	import { clamp, DURATION, labelRows, laneX, lerp, short, smooth, type Cast } from './scene';

	let { cast, t }: { cast: Cast; t: number } = $props();

	const STARS = Array.from({ length: 60 }, (_, i) => ({
		x: (i * 137) % 640,
		y: (i * 89) % 320,
		r: 0.6 + (i % 3) * 0.5
	}));
	const PARTS = [0, 45, 90, 135, 180, 225, 270, 315];

	const count = $derived(cast.entrants.length);
	const scale = $derived(count > 16 ? 0.75 : count > 8 ? 0.88 : 1);

	const GROUND = 322;
	// Top of the launch deck, where the fins rest.
	const DECK = GROUND + 20;
	// The moon is the bottom of a wide disc, low enough that every lane ends on it.
	const MOON_R = 1500;
	const MOON_Y = 100 - MOON_R;
	// Where a rocket in the lane at `x` comes to rest: just inside the lit surface.
	const landingY = (x: number) => MOON_Y + Math.sqrt(MOON_R ** 2 - (x - 320) ** 2) - 24;
	const LIFTOFF = 0.22;
	const LANDING = 0.9;

	// Share of the way flown after `p` of the flight, 0 to 1.
	const flight = $derived(clamp((t - LIFTOFF) / (LANDING - LIFTOFF)));

	const rockets = $derived.by(() => {
		// Both of two rockets, two of three or four, and half of a bigger field fire a booster, so
		// a boost does not give the winner away. Who boosts first varies.
		const boosters = count < 5 ? Math.min(count, 2) : Math.ceil(count / 2);
		const rival = Math.floor(cast.entrants[0].seed * (count - 1));
		// The other rockets, starting from a random one: the first fails just short of the moon,
		// the second loses narrowly.
		const others = Array.from({ length: count - 1 }, (_, k) => (cast.winner + 1 + ((rival + k) % (count - 1))) % count);
		const [bluffer, runnerUp] = others;
		const turn = Math.floor(cast.entrants[cast.winner].seed * boosters);
		const ignitions = [cast.winner, ...others.slice(0, boosters - 1)];

		let blasts = 0;

		return cast.entrants.map((entrant, i) => {
			const won = i === cast.winner;
			const slot = ignitions.indexOf(i);
			// Share of the flight at which this rocket's booster fires; never for the others.
			const ignite =
				slot < 0 ? Infinity : 0.5 + (((slot + turn) % boosters) / Math.max(1, boosters - 1)) * 0.18;
			const fate = won
				? 'arrive'
				: i === bluffer
					? entrant.seed < 0.5
						? 'explode'
						: 'stall'
					: i === runnerUp
						? 'slow'
						: entrant.seed < 0.3
							? 'explode'
							: entrant.seed < 0.55
								? 'stall'
								: 'slow';
			// Boosting rivals fail after their booster has fired, the others at any point.
			const failAt =
				i === bluffer
					? ignite + (1 - ignite) * 0.7
					: slot >= 0
						? ignite + (1 - ignite) * (0.3 + (entrant.seed % 0.25) * 1.6)
						: 0.25 + (entrant.seed % 0.3) * 1.5;
			const failing = fate === 'explode' || fate === 'stall';
			const p = failing ? Math.min(flight, failAt) : flight;

			let climb: number;
			if (slot >= 0) {
				// Sputters with the pack, then boosts and brakes before touching down.
				const target = won || failing ? 1 : i === runnerUp ? 0.93 : 0.72 + (entrant.seed % 0.2);
				climb =
					p < ignite
						? 0.42 * smooth(p / ignite)
						: lerp(0.42, target, smooth((p - ignite) / (1 - ignite)));
			} else {
				climb = (0.3 + (entrant.seed % 0.25) * 1.6) * p + 0.08 * Math.sin(Math.PI * p * (2 + (i % 3))) ** 2;
			}

			// Only a few explosions shake and flash the screen, however big the crowd is.
			const loud = fate === 'explode' && (i === bluffer || blasts++ < 2);
			const failed = failing && flight >= failAt;
			const since = failed ? clamp((flight - failAt) / 0.13) : 0;
			const stalled = failed && fate === 'stall';
			// Seconds since the failure; gravity then pulls the rocket out of view.
			const falling = failed ? Math.max(0, t - LIFTOFF - failAt * (LANDING - LIFTOFF)) * (DURATION.rocket / 1000) : 0;
			const fall = 40 * falling ** 2;
			const boosting = !failed && flight > ignite && t < LANDING;
			const jitter = t > 0.12 && t < LANDING && !stalled ? Math.sin(t * 700 + i * 3) * (boosting ? 2.5 : 1) : 0;

			return {
				...entrant,
				lane: laneX(i, count),
				x: laneX(i, count) + jitter,
				y: lerp(GROUND, landingY(laneX(i, count)), climb) + (stalled ? fall : 0),
				tilt: stalled ? falling * (i % 2 ? 120 : -120) : 0,
				fall,
				flame: t > 0.14 && !stalled && !(won && t >= LANDING),
				size: (boosting ? 2.4 : 1) * (1 + 0.3 * Math.sin(t * 900 + i * 2)),
				boosting,
				stalled,
				exploded: failed && fate === 'explode',
				loud,
				climb,
				failAt: LIFTOFF + failAt * (LANDING - LIFTOFF),
				since
			};
		});
	});

	// Strength of the shake and flash from liftoff and from recent explosions.
	const blast = $derived(
		Math.max(0, ...rockets.filter((r) => r.exploded && r.loud).map((r) => 1 - clamp((t - r.failAt) / 0.045)))
	);
	const shake = $derived.by(() => {
		const liftoff = t > 0.14 && t < 0.34 ? 1 - Math.abs(t - LIFTOFF) / 0.12 : 0;
		const force = 7 * blast + 4 * Math.max(0, liftoff);
		return { x: Math.sin(t * 1300) * force, y: Math.cos(t * 1700) * force };
	});

	// After the landing the camera closes in on the winner without leaving the stage.
	const zoom = $derived(1 + 0.5 * smooth(clamp((t - LANDING) / (1 - LANDING))));
	const pan = $derived.by(() => {
		const r = rockets[cast.winner];
		const keep = (value: number, size: number) => Math.min(0, Math.max(size - size * zoom, value));
		return { x: keep(320 - r.x * zoom, 640), y: keep(170 - r.y * zoom, 360) };
	});

	// Drawn in lane order; the winner comes to the front only once it has landed.
	const order = $derived.by(() => {
		const all = [...cast.entrants.keys()];
		return t > LANDING ? [...all.filter((i) => i !== cast.winner), cast.winner] : all;
	});

	const countdown = $derived(t > 0 && t < LIFTOFF ? 3 - Math.floor((t / LIFTOFF) * 3) : 0);
	// The moon comes into view as the highest rocket closes in, at the pace of that rocket.
	// Failed rockets keep the height they reached, so the moon never backs away.
	const arrival = $derived(smooth(clamp((Math.max(...rockets.map((r) => r.climb)) - 0.3) / 0.7)));
	// The camera follows the rockets, so the launch site drops out of view.
	const drop = $derived(150 * clamp(flight / 0.22) ** 2);
	const landed = $derived(clamp((t - LANDING) / 0.1));
</script>

<defs>
	<linearGradient id="meteor-tail">
		<stop offset="0" stop-color="#dc2626" stop-opacity="0" />
		<stop offset="0.55" stop-color="#f97316" stop-opacity="0.7" />
		<stop offset="1" stop-color="#fde047" />
	</linearGradient>
</defs>
<rect width="640" height="360" fill="#070b1d" />

<g transform="translate({pan.x + shake.x} {pan.y + shake.y}) scale({zoom})">
	<!-- Stars stretch downwards while the rockets are flying. -->
	{#each STARS as star, i (i)}
		<rect
			x={star.x}
			y={(star.y + flight * 90 * star.r) % 320}
			width={star.r * 1.6}
			height={star.r * 1.6 + (flight > 0 && flight < 1 ? star.r * 9 : 0)}
			rx={star.r}
			fill="#fff"
			opacity={0.3 + 0.35 * Math.sin(t * 60 + i)}
		/>
	{/each}

	{#each [0.28, 0.42, 0.56, 0.72] as start, i (start)}
		{const m = $derived(clamp((t - start) / 0.085))}
		{#if m > 0 && m < 1}
			<!-- Tilted to match the flight path: the tail trails behind the glowing head. -->
			<g transform="translate({i % 2 ? lerp(-40, 820, m) : lerp(680, -180, m)} {110 + i * 55 + m * 60}) scale({i % 2 ? 1 : -1} 1) rotate(4.5)">
				<path d="M0 -10Q-60 -7 -170 0Q-60 7 0 10Z" fill="url(#meteor-tail)" opacity="0.55" />
				<path d="M0 -6Q-45 -3 -125 0Q-45 3 0 6Z" fill="url(#meteor-tail)" />
				<path d="M0 -2.5L-70 0L0 2.5Z" fill="#fff7ed" opacity="0.85" />
				{#each [0, 1, 2, 3, 4, 5, 6] as k (k)}
					<circle
						cx={-28 - k * 21}
						cy={Math.sin(t * 260 + k * 2.3) * (3 + k)}
						r={2.4 - k * 0.25}
						fill="#fdba74"
						opacity={0.9 - k * 0.11}
					/>
				{/each}
				<circle r="15" fill="#fb923c" opacity="0.25" />
				<circle r="10" fill="#fdba74" opacity="0.6" />
				<circle r="6" fill="#fff7ed" />
			</g>
		{/if}
	{/each}

	<g transform="translate(0 {(arrival - 1) * 150})">
		<circle cx="320" cy={MOON_Y + 10 + 4 * Math.sin(t * 40)} r={MOON_R} fill="#fef3c7" opacity="0.1" />
		<circle cx="320" cy={MOON_Y} r={MOON_R} fill="#e5e7eb" />
		{#each [[46, 34, 13], [128, 66, 8], [214, 28, 18], [300, 72, 7], [372, 44, 11], [452, 76, 14], [516, 30, 8], [590, 52, 16]] as [cx, cy, r] (cx)}
			<ellipse {cx} {cy} rx={r} ry={r * 0.6} fill="#cbd5e1" />
		{/each}
	</g>

	<path d="M-20 354Q160 342 320 350T660 346V440H-20Z" transform="translate(0 {drop})" fill="#1f2a44" />

	{#each order as i (i)}
		{const r = $derived(rockets[i])}
		{#if drop < 150}
			<g transform="translate(0 {drop})">
				<!-- Launch pad and the smoke rolling off it -->
				<g transform="translate({r.lane} {DECK})">
					{#if count <= 10}
						<!-- Service tower; its arm swings clear just before liftoff. -->
						{const arm = $derived(1 - clamp((t - 0.15) / 0.05))}
						<path d="M-31 16V-36M-23 16V-36" stroke="#94a3b8" stroke-width="2" />
						<path d="M-31 10l8 -9l-8 -9l8 -9l-8 -9l8 -9" fill="none" stroke="#64748b" stroke-width="1.2" />
						<path d="M-34 -36h14" stroke="#cbd5e1" stroke-width="2" />
						<circle cx="-27" cy="-39" r="2.5" fill="#ef4444" opacity={Math.sin(t * 260 + i) > 0 ? 1 : 0.2} />
						<rect x="-23" y="-22" width={14 * arm} height="3" fill="#f59e0b" />
					{/if}
					<g transform="scale({scale})">
						<!-- Concrete base with a flame trench, then the steel deck -->
						<path d="M-21 5H21L27 18H-27Z" fill="#475569" />
						<path d="M-9 5H9L12 18H-12Z" fill="#0f172a" />
						<path d="M-21 8l-3 7h5l3 -7ZM16 8l3 7h5l-3 -7Z" fill="#facc15" />
						<rect x="-23" width="46" height="6" rx="1.5" fill="#cbd5e1" />
						<rect x="-23" y="4" width="46" height="2" fill="#64748b" />
						{#each [-20, 20] as lamp (lamp)}
							<circle cx={lamp} cy="2" r="1.6" fill={t > 0.15 ? '#fb923c' : '#4ade80'} />
						{/each}
						{#if t > 0.14 && t < 0.42}
							<ellipse cy="12" rx="22" ry="9" fill="#fb923c" opacity={0.8 * (1 - clamp((t - 0.24) / 0.18))} />
						{/if}
					</g>
				</g>
				{#if t > 0.08 && t < 0.5}
					{const puff = $derived(clamp((t - 0.08) / 0.42))}
					<g fill="#cbd5e1" opacity={0.75 * (1 - puff)}>
						<circle cx={r.lane - 14 - puff * 22} cy={DECK + 4 - puff * 8} r={6 + puff * 18} />
						<circle cx={r.lane + 14 + puff * 22} cy={DECK + 4 - puff * 8} r={6 + puff * 18} />
						<circle cx={r.lane} cy={DECK + 6} r={8 + puff * 14} />
					</g>
				{/if}
			</g>
		{/if}

		{#if r.stalled}
			<g fill="#64748b">
				{#each [0, 1, 2, 3] as k (k)}
					<circle cx={r.x + Math.sin(t * 40 + k * 2) * 6} cy={r.y - 14 - k * 13} r={4 + k * 2} opacity={0.6 - k * 0.13} />
				{/each}
			</g>
		{/if}

		{#if !r.exploded}
			<g transform="translate({r.x} {r.y}) rotate({r.tilt}) scale({scale})">
				{#if r.flame}
					<path d="M-8 17Q0 {17 + 30 * r.size} 8 17Z" fill={r.boosting ? '#38bdf8' : '#f97316'} />
					<path d="M-4 17Q0 {17 + 17 * r.size} 4 17Z" fill={r.boosting ? '#f0f9ff' : '#fde047'} />
				{/if}
				<path d="M-9 6L-18 20L-9 17ZM9 6L18 20L9 17Z" fill={r.color} />
				<path d="M0 -26C11 -16 12 4 9 18H-9C-12 4 -11 -16 0 -26Z" fill="#f8fafc" />
				<path d="M0 -26C5 -22 8 -17 9 -12H-9C-8 -17 -5 -22 0 -26Z" fill={r.color} />
				<circle cy="-2" r="5" fill="#38bdf8" stroke="#334155" stroke-width="2" />
			</g>
			{#if r.boosting}
				<text class="big" x={r.x} y={r.y + 66} fill="#7dd3fc">BOOST!</text>
			{/if}
		{:else if r.since < 1}
			<g transform="translate({r.x} {r.y})" opacity={1 - r.since}>
				<circle r={12 + r.since * 62} fill="none" stroke="#fde047" stroke-width={5 * (1 - r.since)} />
				<circle r={12 + r.since * 30} fill="#f97316" />
				<circle r={7 + r.since * 17} fill="#fde047" />
				{#each PARTS as angle, k (angle)}
					<g transform="rotate({angle})">
						<rect
							x={16 + r.since * (40 + (k % 3) * 18)}
							y="-3"
							width="10"
							height="5"
							fill={k % 2 ? r.color : '#f8fafc'}
						/>
					</g>
				{/each}
				{#if r.loud}
					<text class="big" y="-18" fill="#fff">KABOOM!</text>
				{/if}
			</g>
		{/if}

		{#if r.exploded && r.y + r.fall < 400}
			{const y = $derived(r.y + r.fall)}
			<g fill="#64748b">
				{#each [1, 2, 3] as k (k)}
					<circle cx={r.x + Math.sin(t * 60 + k * 2) * 5} cy={y - k * 15} r={4 + k * 2.5} opacity={0.6 - k * 0.15} />
				{/each}
			</g>
			<g transform="translate({r.x} {y}) rotate({r.fall * (i % 2 ? 1.6 : -1.6)}) scale({scale})">
				<path d="M0 -26C11 -16 12 4 9 18L3 13L-2 19L-9 14C-12 4 -11 -16 0 -26Z" fill="#475569" />
				<path d="M-9 6L-18 20L-9 17Z" fill={r.color} opacity="0.7" />
				<circle cy="-2" r="5" fill="#0f172a" />
				<path d="M-3 12Q0 0 3 12Z" fill="#fb923c" opacity={0.6 + 0.4 * Math.sin(t * 500 + i)} />
			</g>
		{/if}

		<!-- The name rides above its rocket; a crowd's tags are staggered until the winner lands. -->
		{#if !r.exploded}
			{const lift = $derived((i % labelRows(count)) * 12 * (i === cast.winner ? 1 - landed : 1))}
			<g transform="translate({r.x} {r.y - 40 - lift})">
				<rect x="-33" y="-9" width="66" height="13" rx="3" fill={r.color} />
				<text y="1" fill="#0b1026">{short(r.name)}</text>
			</g>
		{/if}
	{/each}

	{#if landed > 0}
		{const r = $derived(rockets[cast.winner])}
		{const wave = $derived(clamp((t - LANDING) / 0.06))}
		<ellipse cx={r.x} cy={r.y - 18} rx={10 + wave * 90} ry={3 + wave * 18} fill="none" stroke="#fde047" stroke-width={4 * (1 - wave)} />
		<g transform="translate({r.x + 14} {r.y - 14}) scale({smooth(landed)})">
			<path d="M0 12V-20" stroke="#334155" stroke-width="2" />
			<path d="M0 -20H24L18 -13L24 -6H0Z" fill={r.color} />
		</g>
		{#each Array.from({ length: 24 }, (_, i) => i) as i (i)}
			<rect
				x={r.x + Math.cos(i * 1.4) * landed * (24 + (i % 4) * 16)}
				y={r.y + Math.sin(i * 1.4) * landed * (18 + (i % 3) * 14) + landed * landed * 26}
				width="4"
				height="4"
				fill={cast.entrants[i % cast.entrants.length].color}
			/>
		{/each}
	{/if}
</g>

<rect width="640" height="360" fill="#fff7ed" opacity={blast * 0.35} />

{#if countdown}
	{const beat = $derived((t / LIFTOFF) * 3 - (3 - countdown))}
	<g transform="translate(320 180) scale({1.6 - beat * 0.6})" opacity={1 - beat * 0.6}>
		<text class="huge" y="22" fill="#fde047">{countdown}</text>
	</g>
{:else if t >= LIFTOFF && t < LIFTOFF + 0.08}
	<g transform="translate(320 180) scale({1 + (t - LIFTOFF) * 6})" opacity={1 - (t - LIFTOFF) / 0.08}>
		<text class="huge" y="22" fill="#fb923c">GO!</text>
	</g>
{/if}

{#if landed > 0}
	{const winner = $derived(cast.entrants[cast.winner])}
	<g transform="translate(320 318) scale({smooth(clamp(landed * 2))})">
		<rect x="-150" y="-24" width="300" height="42" rx="8" fill="#0f172a" stroke={winner.color} stroke-width="3" />
		<text class="big" y="4" fill="#fff">🚀 {short(winner.name, 18)} lands!</text>
	</g>
{/if}
