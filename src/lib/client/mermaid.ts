import { mount, unmount } from 'svelte';
import DiagramViewer from '$lib/components/DiagramViewer.svelte';
import { getThemeMeta } from '$lib/theme.svelte';

let renderCount = 0;
// Mermaid configuration is global, so renders run strictly one after another.
let queue: Promise<unknown> = Promise.resolve();
const viewers = new Map<HTMLElement, ReturnType<typeof mount>>();

function removeViewer(block: HTMLElement) {
	const viewer = viewers.get(block);
	if (viewer) unmount(viewer);
	viewers.delete(block);
}

async function renderBlocks(root: ParentNode) {
	// viewers whose markup was since replaced (new preview HTML or another post)
	for (const block of viewers.keys()) if (!block.isConnected) removeViewer(block);

	const blocks = Array.from(root.querySelectorAll<HTMLElement>('.mermaid-block[data-mermaid]'));
	if (!blocks.length) return;

	const { default: mermaid } = await import('mermaid');
	mermaid.initialize({
		startOnLoad: false,
		securityLevel: 'strict',
		theme: getThemeMeta().group === 'dark' ? 'dark' : 'default',
		// the dark theme's "neo" look paints node borders with a gradient; keep them one solid color
		themeVariables: { useGradient: false },
		fontFamily: getComputedStyle(document.body).fontFamily,
		suppressErrorRendering: true
	});

	for (const block of blocks) {
		const source = block.dataset.mermaid;
		if (!source) continue;
		if (!viewers.has(block)) block.textContent = 'Loading diagram…';
		const id = `mermaid-${Date.now()}-${renderCount++}`;
		// a failed render can leave its scratch node in <body>; this must run before the
		// SVG is mounted, because the mounted <svg> carries the same id
		const removeScratch = () => {
			document.getElementById(id)?.remove();
			document.getElementById(`d${id}`)?.remove();
		};
		try {
			const { svg } = await mermaid.render(id, source);
			removeScratch();
			removeViewer(block);
			block.replaceChildren();
			viewers.set(block, mount(DiagramViewer, { target: block, props: { svg } }));
		} catch (error) {
			removeScratch();
			removeViewer(block);
			const message = document.createElement('p');
			message.textContent = `The diagram could not be rendered: ${
				error instanceof Error ? error.message.split('\n')[0] : 'invalid syntax'
			}`;
			const code = document.createElement('pre');
			code.textContent = source;
			block.replaceChildren(message, code);
		}
		block.setAttribute('data-rendered', 'true');
	}
}

export function renderMermaidBlocks(root: ParentNode): Promise<void> {
	const run = () => renderBlocks(root);
	const result = queue.then(run, run);
	queue = result.catch(() => undefined);
	return result;
}
