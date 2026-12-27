<script lang="ts">
	// snippets are typed in turn, themed on knowledge, second brain and notes;
	// keep to 8 snippets of at most 5 lines and 36 columns
	const SNIPPETS = [
		`def refine(ideas):
    notes = []
    for i in ideas:
        notes.append(i.solid())
    return notes`,
		`def capture(idea):
    note = Note(idea)
    note.tags = extract_tags(idea)
    brain.save(note)
    return note`,
		`def link(a, b):
    a.links.add(b)
    b.links.add(a)
    return a.links & b.links`,
		`def recall(query):
    hits = brain.search(query)
    hits.sort(key=lambda n: n.score)
    return hits[:5]`,
		`def distill(notes):
    ideas = set()
    for n in notes:
        ideas |= n.key_points()
    return sorted(ideas)`,
		`def review(note, recalled):
    if recalled:
        note.interval *= 2
    else:
        note.interval = 1`,
		`def daily_note(date):
    path = f"notes/{date}.md"
    if not exists(path):
        write(path, "# Today")
    return path`,
		`def organize(notes):
    topics = defaultdict(list)
    for n in notes:
        topics[n.topic].append(n)
    return topics`
	];
	const LINES = Math.max(...SNIPPETS.map((snippet) => snippet.split('\n').length));

	const TYPE_MS = 55;
	const HOLD_MS = 2800;
	const PAUSE_MS = 700;

	const KEYWORDS = new Set(['def', 'for', 'in', 'return', 'if', 'not', 'else', 'lambda']);

	let index = $state(0);
	let typed = $state(0);
	let code = $derived(SNIPPETS[index]);

	// split the typed prefix into coloured tokens; ok to run on partial code
	let tokens = $derived(
		(code.slice(0, typed).match(/\w+|\s+|[^\w\s]/g) ?? []).map((text, i, all) => {
			let cls = '';
			if (KEYWORDS.has(text)) cls = 'text-accent';
			else if (/^\d+$/.test(text)) cls = 'text-accent';
			else if (all[i - 1] === 'def' || all[i + 1] === '(' || (all[i - 1] === '.' && all[i + 1] === '('))
				cls = 'text-fg';
			else cls = 'text-fg-muted';
			return { text, cls };
		})
	);

	$effect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			typed = code.length;
			return;
		}

		let timer: ReturnType<typeof setTimeout>;
		function step() {
			if (typed < code.length) {
				typed += 1;
				// pause a little longer at line breaks
				timer = setTimeout(step, code[typed - 1] === '\n' ? TYPE_MS * 4 : TYPE_MS);
			} else {
				timer = setTimeout(() => {
					typed = 0;
					index = (index + 1) % SNIPPETS.length;
					timer = setTimeout(step, PAUSE_MS);
				}, HOLD_MS);
			}
		}
		timer = setTimeout(step, PAUSE_MS);

		return () => clearTimeout(timer);
	});
</script>

<!-- fixed height so the layout does not jump while typing -->
<pre
	class="w-full max-w-80 overflow-hidden font-mono text-sm opacity-40 leading-normal whitespace-pre"
	style="height: calc({LINES} * 1.5em)"
	aria-hidden="true"><code
		>{#each tokens as token}<span class={token.cls}>{token.text}</span>{/each}<span
			class="cursor ml-px inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-accent"
		></span></code
	></pre>

<style>
	.cursor {
		animation: blink 1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
