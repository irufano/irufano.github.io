// Floating toolbar added to every material at build time (see src/lib/server/materials.ts).
// Lives in a shadow root on <html>, so material styles and zoom don't reach it.
(() => {
	// read while the script runs: document.currentScript is null afterwards
	const themes = JSON.parse(document.currentScript?.dataset.themes ?? '{}');
	// empty when the material has no content.md
	const markdownUrl = document.currentScript?.dataset.md;
	const host = document.createElement('div');
	const root = host.attachShadow({ mode: 'open' });
	root.innerHTML = `
<style>
	/* !important here beats material CSS, so no material style reaches the toolbar */
	:host { all: initial !important; }
	/* fallback: the "terminal" theme. The active theme is set on the host, see applyTheme() */
	:host { --bg: #0a0a0a; --bg-alt: #111111; --fg: #d4d4d4; --fg-muted: #8a8a8a; --border: #262626; --accent: #4ade80; --accent-fg: #052e12; }
	* { box-sizing: border-box; margin: 0; padding: 0; font: 500 12px/1.4 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
	[hidden] { display: none !important; }
	canvas { position: fixed; inset: 0; width: 100vw; height: 100dvh; pointer-events: none; z-index: 2147483646; }
	canvas.draw { pointer-events: auto; cursor: crosshair; touch-action: none; }
	.dock { position: fixed; z-index: 2147483647; width: 48px; height: 48px; opacity: .4; transition: opacity .15s; }
	.dock:hover, .dock:focus-within, .dock.open { opacity: 1; }
	svg { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
	button { display: flex; align-items: center; gap: 8px; background: var(--bg-alt); color: var(--fg); border: 1px solid var(--border); border-radius: 0; cursor: pointer; transition: border-color .15s, color .15s; }
	button:hover { border-color: var(--accent); }
	button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
	.fab { width: 48px; height: 48px; justify-content: center; color: var(--accent); background: var(--bg); touch-action: none; cursor: grab; }
	.fab svg { width: 20px; height: 20px; }
	.menu { position: absolute; width: 224px; max-height: calc(100dvh - 72px); overflow-y: auto; display: grid; gap: 4px; padding: 8px; background: var(--bg); border: 1px solid var(--border); box-shadow: 0 10px 30px rgb(0 0 0 / .35); scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
	.menu.up { bottom: 56px; } .menu.down { top: 56px; }
	.menu.left { right: 0; } .menu.right { left: 0; }
	.menu button { padding: 8px 10px; text-align: left; }
	.row { display: flex; gap: 4px; }
	.row button { flex: 1; justify-content: center; }
	.swatch { height: 28px; }
	.swatch, .swatch[aria-pressed="true"] { background: var(--c); }
	.swatch:not([aria-pressed="true"]) { opacity: .45; }
	.swatch[aria-pressed="true"] { border-color: var(--fg); box-shadow: inset 0 0 0 2px var(--bg); }
	.toast { position: fixed; left: 50%; bottom: 70px; translate: -50% 0; z-index: 2147483647; padding: 8px 14px; background: var(--bg); color: var(--fg); border: 1px solid var(--border); white-space: nowrap; }
	dialog[open] { display: block; width: 100vw; height: 100dvh; max-width: none; max-height: none; border: 0; padding: 0; background: transparent; }
	dialog::backdrop { background: rgb(0 0 0 / .7); backdrop-filter: blur(4px); }
	iframe { display: block; width: 100%; height: 100%; border: 0; color-scheme: normal; transition: opacity .25s; }
	@media print { * { display: none !important; } }
</style>
<canvas aria-hidden="true"></canvas>
<div class="dock">
	<div class="menu" id="menu" role="group" aria-label="Pengaturan materi" hidden>
		<button data-act="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Kembali (Esc)</button>
		<button data-act="fullscreen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>Layar penuh</button>
		<button data-act="copy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>Salin link</button>
		<button data-act="downloadMd" data-md hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5"/></svg>Download MD</button>
		<button data-act="copyMd" data-md hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 13H8M16 17H8"/></svg>Salin URL MD</button>
		<button data-act="timer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/></svg>Countdown</button>
		<div class="row">
			<button data-act="smaller" aria-label="Perkecil tampilan">A−</button>
			<button data-act="reset" aria-label="Ukuran normal">100%</button>
			<button data-act="bigger" aria-label="Perbesar tampilan">A+</button>
		</div>
		<button data-mode="laser" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"/></svg>Pointer laser (L)</button>
		<button data-mode="draw" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>Coret-coret (D)</button>
		<div class="row" id="pens" hidden>
			<button class="swatch" data-color="#ff2d2d" style="--c:#ff2d2d" aria-label="Pena merah" aria-pressed="true"></button>
			<button class="swatch" data-color="#2563eb" style="--c:#2563eb" aria-label="Pena biru" aria-pressed="false"></button>
			<button class="swatch" data-color="#0b0b0b" style="--c:#0b0b0b" aria-label="Pena hitam" aria-pressed="false"></button>
		</div>
		<button data-act="clear"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21"/><path d="m5.082 11.09 8.828 8.828"/></svg>Hapus coretan (C)</button>
		<button data-act="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>Sembunyikan (H)</button>
	</div>
	<button class="fab" aria-label="Pengaturan materi (bisa digeser)" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/></svg></button>
</div>
<div class="toast" role="status" hidden></div>
<dialog aria-label="Countdown"></dialog>`;
	document.documentElement.append(host);

	// the site's mono font: a material need not load it itself
	const font = document.createElement('link');
	font.rel = 'stylesheet';
	font.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&display=swap';
	document.head.append(font);

	// same choice as src/app.html: the stored theme, else by the system's colour scheme
	const light = matchMedia('(prefers-color-scheme: light)');
	function applyTheme() {
		let stored;
		try {
			stored = localStorage.getItem('theme');
		} catch {
			// storage blocked: follow the system
		}
		const palette = themes[stored] ?? themes[light.matches ? 'one-light' : 'terminal'] ?? {};
		for (const [name, value] of Object.entries(palette)) host.style.setProperty(`--${name}`, value);
	}
	applyTheme();
	light.addEventListener('change', applyTheme);
	// the theme was changed in another tab, or before returning with the back button
	addEventListener('storage', applyTheme);
	addEventListener('pageshow', applyTheme);

	const $ = (selector) => root.querySelector(selector);
	const dock = $('.dock');
	const fab = $('.fab');
	const menu = $('#menu');
	const canvas = $('canvas');
	const ctx = canvas.getContext('2d');

	let toastTimer;
	function toast(message) {
		const el = $('.toast');
		el.textContent = message;
		el.hidden = false;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (el.hidden = true), 2500);
	}

	/* ---------- position and dragging ---------- */
	const KEY = 'material-toolbar-position';
	let position = {};
	let saved = {};
	try {
		saved = JSON.parse(localStorage.getItem(KEY)) ?? saved;
	} catch {
		// storage blocked or unreadable: start in the default corner
	}

	function place(x, y) {
		// default corner sits above a bottom navigation bar
		const maxX = innerWidth - 56;
		const maxY = innerHeight - 56;
		position = {
			x: Math.min(Math.max(8, x ?? maxX), maxX),
			y: Math.min(Math.max(8, y ?? maxY - 64), maxY)
		};
		dock.style.left = `${position.x}px`;
		dock.style.top = `${position.y}px`;
	}
	const restore = () => place(saved.x, saved.y);
	restore();

	function setOpen(open) {
		menu.hidden = !open;
		dock.classList.toggle('open', open);
		fab.setAttribute('aria-expanded', open);
		if (!open) return;
		// open toward the side with more room
		const up = position.y > innerHeight / 2;
		const left = position.x > innerWidth / 2;
		menu.className = `menu ${up ? 'up' : 'down'} ${left ? 'left' : 'right'}`;
		menu.style.maxHeight = `${(up ? position.y : innerHeight - position.y - 48) - 16}px`;
	}

	let drag;
	let dragged = false;
	fab.addEventListener('pointerdown', (e) => {
		drag = { x: e.clientX, y: e.clientY, left: position.x, top: position.y };
		dragged = false;
		fab.setPointerCapture(e.pointerId);
	});
	fab.addEventListener('pointermove', (e) => {
		if (!drag) return;
		const dx = e.clientX - drag.x;
		const dy = e.clientY - drag.y;
		if (!dragged && Math.hypot(dx, dy) < 6) return;
		dragged = true;
		setOpen(false);
		place(drag.left + dx, drag.top + dy);
	});
	const endDrag = () => {
		drag = undefined;
		if (!dragged) return;
		saved = position;
		try {
			localStorage.setItem(KEY, JSON.stringify(position));
		} catch {
			// not remembering the position is harmless
		}
	};
	fab.addEventListener('pointerup', endDrag);
	fab.addEventListener('pointercancel', endDrag);
	fab.addEventListener('click', (e) => {
		// a drag also ends in a click; keyboard clicks have detail 0
		if (dragged && e.detail) return;
		setOpen(menu.hidden);
	});

	/* ---------- zoom ---------- */
	let zoom = 1;
	// a page locked to the viewport height (a slide deck) must shrink as it is zoomed
	const locked = Math.abs(document.body.getBoundingClientRect().height - innerHeight) < 2;
	function setZoom(value) {
		zoom = Math.min(Math.max(value, 0.7), 1.6);
		document.body.style.zoom = zoom;
		if (locked) document.body.style.height = `${100 / zoom}dvh`;
		toast(`Ukuran ${Math.round(zoom * 100)}%`);
	}

	/* ---------- laser and drawing ---------- */
	let mode = null;
	let color = '#ff2d2d';
	let strokes = [];
	let stroke;
	let laser = [];
	let frame;

	function line(points) {
		ctx.beginPath();
		points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
		if (points.length === 1) ctx.lineTo(points[0].x + 0.1, points[0].y);
		ctx.stroke();
	}

	function paint() {
		ctx.clearRect(0, 0, innerWidth, innerHeight);
		ctx.lineCap = ctx.lineJoin = 'round';
		ctx.lineWidth = 4;
		for (const s of strokes) {
			ctx.strokeStyle = s.color;
			line(s.points);
		}
		if (mode !== 'laser' || !laser.length) return;
		// a short fading trail ending in a glowing dot
		const now = performance.now();
		const head = laser[laser.length - 1];
		laser = laser.filter((p) => p === head || now - p.t < 180);
		ctx.strokeStyle = 'rgba(255, 30, 30, .45)';
		ctx.lineWidth = 5;
		line(laser);
		ctx.save();
		ctx.shadowColor = '#ff1e1e';
		ctx.shadowBlur = 16;
		ctx.fillStyle = '#ff1e1e';
		ctx.beginPath();
		ctx.arc(head.x, head.y, 7, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		if (laser.length > 1) schedule();
	}
	function schedule() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(paint);
	}

	function resize() {
		const ratio = devicePixelRatio || 1;
		canvas.width = innerWidth * ratio;
		canvas.height = innerHeight * ratio;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		paint();
	}
	resize();
	addEventListener('resize', () => {
		resize();
		restore();
		setOpen(false);
	});

	function setMode(next) {
		mode = mode === next ? null : next;
		laser = [];
		canvas.classList.toggle('draw', mode === 'draw');
		root.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
		$('#pens').hidden = mode !== 'draw';
		paint();
		if (mode) toast(mode === 'laser' ? 'Laser aktif. Esc untuk keluar.' : 'Mode coret. Esc untuk keluar.');
	}
	function clear() {
		strokes = [];
		stroke = undefined;
		paint();
	}

	// the laser only watches the pointer, so the page underneath stays clickable
	const point = (e) => ({ x: e.clientX, y: e.clientY, t: performance.now() });
	addEventListener('pointermove', (e) => {
		if (mode !== 'laser') return;
		laser.push(point(e));
		schedule();
	}, true);
	canvas.addEventListener('pointerdown', (e) => {
		setOpen(false);
		canvas.setPointerCapture(e.pointerId);
		stroke = { color, points: [point(e)] };
		strokes.push(stroke);
		schedule();
	});
	canvas.addEventListener('pointermove', (e) => {
		if (!stroke) return;
		stroke.points.push(point(e));
		schedule();
	});
	const endStroke = () => (stroke = undefined);
	canvas.addEventListener('pointerup', endStroke);
	canvas.addEventListener('pointercancel', endStroke);

	// drawings belong to what was on screen: drop them when the URL (e.g. #slide) changes
	let url = location.href;
	setInterval(() => {
		if (location.href === url) return;
		url = location.href;
		if (strokes.length) clear();
	}, 200);

	/* ---------- countdown ---------- */
	// the site's /countdown page in a full-screen frame: the same timer and settings as the slide viewer
	const timer = $('dialog');
	let countdownFrame;

	function openTimer() {
		setOpen(false);
		countdownFrame = document.createElement('iframe');
		countdownFrame.title = 'Countdown';
		// passed down to the YouTube player inside
		countdownFrame.allow = 'autoplay; encrypted-media';
		countdownFrame.src = '/countdown';
		// shown once the page says it has painted itself see-through
		countdownFrame.style.opacity = '0';
		countdownFrame.onload = () => countdownFrame?.contentWindow.focus();
		timer.append(countdownFrame);
		timer.showModal();
	}

	// removing the frame is what stops the music
	timer.addEventListener('close', () => {
		countdownFrame?.remove();
		countdownFrame = undefined;
	});
	addEventListener('message', (e) => {
		if (e.origin !== location.origin || e.source !== countdownFrame?.contentWindow) return;
		if (e.data === 'countdown:ready') countdownFrame.style.opacity = '1';
		if (e.data === 'countdown:close') {
			// fade back to the material instead of cutting to it
			timer.animate([{ opacity: 1 }, { opacity: 0 }], 600).finished.then(() => timer.close());
		}
	});

	/* ---------- actions ---------- */
	// hides only the button and menu: the laser, drawing and their shortcuts keep working
	function toggleHidden() {
		setOpen(false);
		dock.hidden = !dock.hidden;
		if (dock.hidden) toast('Toolbar disembunyikan. Tekan H untuk menampilkannya.');
	}

	async function copyText(text, done) {
		try {
			await navigator.clipboard.writeText(text);
			toast(done);
		} catch {
			prompt('Salin link ini:', text);
		}
	}

	const actions = {
		back() {
			const sameSite = document.referrer && new URL(document.referrer).origin === location.origin;
			if (sameSite && history.length > 1) history.back();
			else location.href = '/materials';
		},
		fullscreen() {
			if (document.fullscreenElement) document.exitFullscreen();
			else document.documentElement.requestFullscreen().catch(() => toast('Layar penuh ditolak browser.'));
		},
		copy: () => copyText(location.href, 'Link disalin.'),
		copyMd: () => copyText(new URL(markdownUrl, location.href).href, 'URL markdown disalin.'),
		downloadMd() {
			const link = document.createElement('a');
			link.href = markdownUrl;
			link.download = markdownUrl.split('/').pop();
			link.click();
		},
		timer: openTimer,
		smaller: () => setZoom(zoom - 0.1),
		reset: () => setZoom(1),
		bigger: () => setZoom(zoom + 0.1),
		clear,
		// touch screens have no H key: reloading brings the toolbar back
		hide: toggleHidden
	};
	if (markdownUrl) root.querySelectorAll('[data-md]').forEach((b) => (b.hidden = false));
	// no element fullscreen on iPhone
	if (!document.fullscreenEnabled) $('[data-act="fullscreen"]').hidden = true;

	menu.addEventListener('click', (e) => {
		const button = e.target.closest('button');
		if (!button) return;
		const { act, mode: next, color: pen } = button.dataset;
		if (act) actions[act]();
		if (next) {
			setMode(next);
			setOpen(false);
		}
		if (pen) {
			color = pen;
			root.querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-pressed', b === button));
		}
	});

	// pressing anywhere else closes the menu
	addEventListener('pointerdown', (e) => {
		if (!menu.hidden && !e.composedPath().includes(dock)) setOpen(false);
	}, true);

	addEventListener('keydown', (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || timer.open) return;
		if (e.target.closest?.('input:not([type=range]), textarea, select, [contenteditable]')) return;
		const key = e.key.toLowerCase();
		if (key === 'h') return toggleHidden();
		if (key === 'l') setMode('laser');
		else if (key === 'd') setMode('draw');
		else if (key === 'c') clear();
		else if (key === 'escape' && !e.repeat) {
			// closes whatever is open first; leaves the page only when nothing is
			const busy = !menu.hidden || mode || document.fullscreenElement || document.querySelector('dialog[open]');
			setOpen(false);
			if (mode) setMode(mode);
			// a material that used Esc itself says so with preventDefault, maybe in a later listener
			if (!busy) setTimeout(() => e.defaultPrevented || actions.back());
		}
	});
})();
