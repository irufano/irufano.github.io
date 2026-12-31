import { mount, unmount } from 'svelte';
import DiagramViewer from '$lib/components/DiagramViewer.svelte';

let renderCount = 0;
const viewers = new Map<HTMLElement, ReturnType<typeof mount>>();

function removeViewer(block: HTMLElement) {
	const viewer = viewers.get(block);
	if (viewer) unmount(viewer);
	viewers.delete(block);
}

/** Draws ```mermaid blocks with Pele. Colors come from the --pele-* variables in layout.css. */
export async function renderMermaidBlocks(root: ParentNode): Promise<void> {
	// viewers whose markup was since replaced (new preview HTML or another post)
	for (const block of viewers.keys()) if (!block.isConnected) removeViewer(block);

	if (!root.querySelector('.mermaid-block[data-mermaid]')) return;

	const [{ render }] = await Promise.all([import('pele'), document.fonts.ready]);
	const fontFamily = getComputedStyle(document.body).fontFamily;

	// queried after the await, so a call that overlaps another skips what is already drawn
	for (const block of root.querySelectorAll<HTMLElement>('.mermaid-block[data-mermaid]')) {
		const source = block.dataset.mermaid;
		if (!source || viewers.has(block)) continue;
		try {
			const { svg } = render(source, { fontFamily, idPrefix: `diagram-${renderCount++}` });
			block.replaceChildren();
			viewers.set(block, mount(DiagramViewer, { target: block, props: { svg } }));
		} catch (error) {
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
