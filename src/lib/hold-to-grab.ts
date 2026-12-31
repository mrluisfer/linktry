/** How long a finger waits on something to pick it up (ms), and how much it may tremble meanwhile (px). */
const HOLD = 180;
const STILL = 8;

/**
 * For what moves any way inside a page that scrolls. A swipe goes on scrolling the page; a finger that
 * waits a moment picks the element up, and from then on it follows the finger. Give it `touch-action: pan-y`.
 */
export function holdToGrab(element: HTMLElement, onGrab: (held: boolean) => void): () => void {
	const listening = new AbortController();
	const { signal } = listening;
	let held = false;
	let timer: ReturnType<typeof setTimeout>;
	let from = { x: 0, y: 0 };

	const letGo = () => {
		clearTimeout(timer);
		if (held) onGrab(false);
		held = false;
	};
	element.addEventListener(
		'touchstart',
		({ touches: [finger] }) => {
			letGo();
			from = { x: finger!.clientX, y: finger!.clientY };
			timer = setTimeout(() => {
				held = true;
				onGrab(true);
			}, HOLD);
		},
		{ signal, passive: true }
	);
	element.addEventListener(
		'touchmove',
		(event) => {
			const finger = event.touches[0]!;
			if (held) event.preventDefault();
			else if (Math.hypot(finger.clientX - from.x, finger.clientY - from.y) > STILL)
				clearTimeout(timer);
		},
		{ signal, passive: false }
	);
	element.addEventListener('touchend', letGo, { signal });
	element.addEventListener('touchcancel', letGo, { signal });
	return () => {
		clearTimeout(timer);
		listening.abort();
	};
}
