/** How far below the top of the room the drop hangs when nobody holds it. */
const REST = 125;
/** Less than this is a click with a shaky hand. */
const GRIP = 5;
/** Less than this and the blinds do not notice. */
const ENOUGH = 26;
/** The drop stays this far from the walls. */
const WALL = 16;
const CEILING = 40;

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(value, high));

/**
 * Holding the button of the mouse anywhere in the room, or a finger on the chain, takes the drop to
 * the hand: more chain comes out of the ceiling. Letting go calls `onPull`. A press that does not move
 * is still a click, for the button or for the link that covers the room.
 */
export function holdChain(button: HTMLElement, onPull: () => void): () => void {
	const room = button.closest<HTMLElement>('[data-room]')!;
	const reach = button.querySelector<HTMLElement>('[data-reach]')!;
	const listening = new AbortController();
	const { signal } = listening;

	let press: PointerEvent | undefined;
	let held = false;
	let pulled = 0;
	let justHeld = false;

	const follow = ({ clientX, clientY }: PointerEvent) => {
		const walls = room.getBoundingClientRect();
		const hook = button.offsetLeft + button.offsetWidth / 2;
		const x = between(WALL, clientX - walls.left, walls.width - WALL) - hook;
		const y = between(CEILING, clientY - walls.top, walls.height - WALL);
		pulled = Math.hypot(x, y - REST);
		reach.style.transform = `rotate(${Math.atan2(-x, y).toFixed(4)}rad) translateY(${(Math.hypot(x, y) - REST).toFixed(1)}px)`;
	};

	const letGo = () => {
		press = undefined;
		held = false;
		button.removeAttribute('data-held');
		reach.style.transform = '';
	};

	room.addEventListener(
		'pointerdown',
		(event) => {
			justHeld = false;
			if (!event.isPrimary || event.button !== 0) return;
			// Elsewhere in the room a finger is there to scroll.
			const onChain = button.contains(event.target as Node);
			if (onChain || event.pointerType === 'mouse') press = event;
		},
		{ signal }
	);
	room.addEventListener(
		'pointermove',
		(event) => {
			if (event.pointerId !== press?.pointerId) return;
			if (!held) {
				if (Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) < GRIP) return;
				held = true;
				button.setAttribute('data-held', '');
				room.setPointerCapture(event.pointerId);
			}
			follow(event);
		},
		{ signal }
	);
	room.addEventListener(
		'pointerup',
		() => {
			justHeld = held;
			letGo();
			if (justHeld && pulled > ENOUGH) onPull();
		},
		{ signal }
	);
	room.addEventListener('pointercancel', letGo, { signal });
	// The click that ends a pull is not one: it would open the link, or undo the pull.
	room.addEventListener(
		'click',
		(event) => {
			if (!justHeld) return;
			justHeld = false;
			event.preventDefault();
			event.stopPropagation();
		},
		{ signal, capture: true }
	);
	// Or the browser would drag the link away, or select its text.
	for (const type of ['dragstart', 'selectstart'] as const)
		room.addEventListener(type, (event) => press && event.preventDefault(), { signal });

	return () => {
		listening.abort();
		letGo();
	};
}
