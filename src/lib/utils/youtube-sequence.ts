/**
 * Plays YouTube videos one after another in a hidden player, starting over after the last one,
 * until stopped. Uses the official IFrame Player API, loaded on first use.
 */

export type YouTubeTrack = { id: string; start: number };

type VideoRequest = { videoId: string; startSeconds: number };
type Player = { loadVideoById: (video: VideoRequest) => void; destroy: () => void };
type YouTubeApi = { Player: new (element: HTMLElement, options: object) => Player };

declare global {
	interface Window {
		YT?: YouTubeApi;
		onYouTubeIframeAPIReady?: () => void;
	}
}

const ENDED = 0;
const PLAYING = 1;

let api: Promise<YouTubeApi> | undefined;

function loadApi(): Promise<YouTubeApi> {
	api ??= new Promise((resolve, reject) => {
		window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
		const script = document.createElement('script');
		script.src = 'https://www.youtube.com/iframe_api';
		script.onerror = () => {
			// so the next countdown tries again
			api = undefined;
			script.remove();
			reject(new Error('YouTube API unavailable'));
		};
		document.head.append(script);
	});
	return api;
}

/** Returns the function that stops the music and removes the player from `host`. */
export function playYouTubeSequence(
	host: HTMLElement,
	tracks: YouTubeTrack[],
	onTrack: (index: number) => void
): () => void {
	let player: Player | undefined;
	let stopped = false;
	let index = 0;
	// videos in a row that would not play, so a list of only those doesn't retry forever
	let failures = 0;

	function next() {
		index = (index + 1) % tracks.length;
		onTrack(index);
		player?.loadVideoById({ videoId: tracks[index].id, startSeconds: tracks[index].start });
	}

	onTrack(index);
	loadApi()
		.then((YT) => {
			if (stopped) return;
			// the API replaces this element with its iframe
			const element = document.createElement('div');
			host.append(element);
			player = new YT.Player(element, {
				videoId: tracks[0].id,
				playerVars: {
					autoplay: 1,
					controls: 0,
					disablekb: 1,
					rel: 0,
					playsinline: 1,
					start: tracks[0].start,
					origin: window.location.origin
				},
				events: {
					onStateChange: ({ data }: { data: number }) => {
						if (data === PLAYING) failures = 0;
						else if (data === ENDED) next();
					},
					// removed, private or not embeddable: go on to the next one
					onError: () => {
						if (++failures < tracks.length) next();
					}
				}
			});
		})
		.catch(() => {
			// blocked or offline - the countdown runs without music
		});

	return () => {
		stopped = true;
		player?.destroy();
		host.replaceChildren();
	};
}
