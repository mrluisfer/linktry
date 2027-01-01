import { buzz } from '@/lib/haptics.ts';
import { holdToGrab } from '@/lib/hold-to-grab.ts';
import { keepIn } from '@/rooms/live/collage.ts';
import { createCard, type Spot } from './card.ts';
import { onCard, type Point, type Tool } from './drawing.ts';
import { holdPencil } from './hold-pencil.ts';

const FRAME = 1000 / 60;
/** How far the card comes towards you at the top of a turn, in px. */
const LIFT = 78;
/** Up to here a touch is a click, however much it trembles, in px. A finger trembles more. */
const STILL = { mouse: 3, finger: 8, drawing: 6 };

/** Where the pointer and the card were when a hand took it, and what that hand has. */
type Hand = { from: Point; start: Point; tool: Tool | undefined };

/**
 * Brings a card to life: a click turns it over, and a hand that moves takes it somewhere else or, with the
 * tool of `data-tool`, draws on it. It only works while something moves, and rests as soon as it settles.
 */
export function holdCard(holder: HTMLElement) {
	const part = (name: string, from: HTMLElement = holder) =>
		from.querySelector<HTMLElement>(`[data-${name}]`)!;
	const [shadow, body, card] = [part('shadow'), part('body'), part('card')];
	const faces = [...holder.querySelectorAll<HTMLElement>('[data-face]')].map((face) => ({
		face,
		shade: part('shade', face),
		shine: part('shine', face)
	}));
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	const listening = new AbortController();
	const { signal } = listening;
	// The button knows which side is up, also when this starts again halfway through a turn.
	const model = createCard(holder.querySelector('[aria-pressed=true]') ? 1 : 0);
	let frame = 0;
	let last = 0;

	const draw = () => {
		const { base, axis, turn, flat, lift, tilt, twist, drift, height } = model.pose();
		const around = `rotate3d(${axis.x.toFixed(4)}, ${axis.y.toFixed(4)}, 0`;
		const slide = `${drift.x.toFixed(2)}px, ${drift.y.toFixed(2)}px`;
		const spin = `rotate(${twist.toFixed(2)}deg)`;

		body.style.transform = `translate3d(${slide}, ${(height + lift * LIFT).toFixed(1)}px) ${spin} rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`;
		card.style.transform = `${around}, ${turn.toFixed(2)}deg)`;

		// The face below is half a turn around the same axis: whatever the axis, it comes up straight.
		const lean = Math.hypot(tilt.x, tilt.y);
		const sweep = (turn / 180) * 2 - 1 + (tilt.y - tilt.x) / 26;
		faces.forEach(({ face, shade, shine }, i) => {
			face.style.transform = i === base ? 'none' : `${around}, 180deg)`;
			shade.style.opacity = ((1 - flat) * 0.42).toFixed(3);
			shine.style.opacity = Math.min(1, lift * 0.9 + lean / 24).toFixed(3);
			shine.style.transform = `translateX(${((i === base ? 1 : -1) * sweep * 60).toFixed(1)}%)`;
		});

		// Seen from above, the shadow narrows the way the card does.
		const way = Math.atan2(-axis.x, axis.y).toFixed(4);
		shadow.style.transform = `translate(${slide}) translateY(${(lift * 22 + height * 0.3).toFixed(1)}px) ${spin} rotate(${way}rad) scaleX(${Math.max(0.14, flat).toFixed(3)}) rotate(${-way}rad)`;
		shadow.style.opacity = (1 - lift * 0.45).toFixed(3);
	};

	const run = (now: number) => {
		const moving = model.step(Math.min((now - last) / FRAME, 3));
		last = now;
		draw();
		frame = moving ? requestAnimationFrame(run) : 0;
	};
	const wake = () => {
		if (calm.matches) {
			model.settle();
			draw();
		} else if (!frame) {
			last = performance.now();
			frame = requestAnimationFrame(run);
		}
	};

	const spotOf = ({ clientX, clientY }: { clientX: number; clientY: number }): Spot => {
		const box = holder.getBoundingClientRect();
		const from = (at: number, start: number, size: number) =>
			Math.max(-1, Math.min(1, ((at - start) / size) * 2 - 1));
		return { x: from(clientX, box.left, box.width), y: from(clientY, box.top, box.height) };
	};
	const on = (
		type: 'down' | 'move' | 'up' | 'cancel' | 'leave',
		act: (event: PointerEvent) => void
	) =>
		holder.addEventListener(
			`pointer${type}`,
			(event) => {
				if (!event.isPrimary) return;
				act(event);
				wake();
			},
			{ signal }
		);

	const pencil = holdPencil([...holder.querySelectorAll<SVGSVGElement>('[data-sheet]')]);
	/** How far it is from its place in the room. */
	let away = readAway(holder);
	/** The one that touches the card, until it lets go. */
	let hand: Hand | undefined;
	let moved = false;
	/** A finger has waited on the card, so it is not a swipe. */
	let waited = false;

	const moveTo = (to: Point) => {
		const { offsetLeft, offsetTop, offsetWidth, offsetHeight, offsetParent } = holder;
		const at = keepIn(
			{ x: offsetLeft + to.x, y: offsetTop + to.y },
			{ width: offsetWidth, height: offsetHeight },
			{ width: offsetParent!.clientWidth, height: offsetParent!.clientHeight }
		);
		away = { x: at.x - offsetLeft, y: at.y - offsetTop };
		holder.style.translate = `${away.x.toFixed(1)}px ${away.y.toFixed(1)}px`;
	};
	const drawOn = (tool: Tool, way: Point[]) => {
		const face = model.up();
		if (face === undefined) return pencil.lift();
		const box = holder.getBoundingClientRect();
		const tilt = parseFloat(getComputedStyle(holder).rotate) || 0;
		const ratio = holder.offsetHeight / holder.offsetWidth;
		pencil.draw(
			face,
			tool,
			way.map((at) => onCard(at, box, tilt, ratio))
		);
	};
	const letGo = () => {
		hand = undefined;
		pencil.lift();
		model.letGo();
		delete holder.dataset.grabbed;
	};

	on('down', (event) => {
		if (event.button !== 0) return;
		moved = false;
		hand = { from: pointOf(event), start: away, tool: holder.dataset.tool as Tool | undefined };
		// On the button and not on the card, or the click would not be for the button.
		(event.target as Element).setPointerCapture(event.pointerId);
		if (!hand.tool) model.press(spotOf(event));
	});
	const follow = (event: PointerEvent, { from, start, tool }: Hand) => {
		const at = pointOf(event);
		const way = { x: at.x - from.x, y: at.y - from.y };
		const begins = !moved;
		if (begins) {
			if (Math.hypot(way.x, way.y) <= stillFor(event, tool)) return;
			// Up or down without waiting is a swipe, and it belongs to the page.
			const swipe = event.pointerType === 'touch' && Math.abs(way.y) >= Math.abs(way.x);
			if (swipe && !tool && !waited) return letGo();
			moved = true;
			if (!tool) {
				model.grab();
				holder.dataset.grabbed = '';
			}
		}
		if (tool) drawOn(tool, [...(begins ? [from] : []), ...stepsOf(event)]);
		else moveTo({ x: start.x + way.x, y: start.y + way.y });
	};
	on('move', (event) => {
		// Whatever took the end of the gesture away, a hand with nothing pressed holds nothing.
		if (hand && event.buttons) follow(event, hand);
		else if (hand) letGo();
		// To draw on it, it has to lie flat.
		model.lean(holder.dataset.tool ? undefined : spotOf(event));
	});
	on('up', letGo);
	on('cancel', () => {
		letGo();
		model.lean(undefined);
	});
	on('leave', () => model.lean(undefined));

	const forget = holdToGrab(holder, (held) => {
		waited = held;
		if (!held || !hand || hand.tool) return;
		buzz(8);
		model.grab();
		wake();
	});
	// In a narrower room, what was near the edge would be left outside.
	addEventListener('resize', () => (away.x || away.y) && moveTo(away), { signal });

	draw();
	return {
		/** Without a place, as with the keyboard, it turns around its middle. */
		flip(at?: { clientX: number; clientY: number }) {
			model.flip(at ? spotOf(at) : { x: 0, y: 0 });
			wake();
		},
		/** Whether the last touch was more than a click. */
		moved: () => moved,
		stop() {
			letGo();
			listening.abort();
			forget();
			cancelAnimationFrame(frame);
		}
	};
}

const pointOf = ({ clientX, clientY }: PointerEvent): Point => ({ x: clientX, y: clientY });

/** Every place of the pointer since the last frame, where the browser tells them. */
function stepsOf(event: PointerEvent): Point[] {
	const steps = event.getCoalescedEvents?.() ?? [];
	return (steps.length ? steps : [event]).map(pointOf);
}

function stillFor({ pointerType }: PointerEvent, tool: Tool | undefined): number {
	if (pointerType !== 'touch') return STILL.mouse;
	return tool ? STILL.drawing : STILL.finger;
}

/** Where it was left, if this starts again. */
function readAway({ style }: HTMLElement): Point {
	const [x = 0, y = 0] = style.translate.split(' ').map((side) => parseFloat(side) || 0);
	return { x, y };
}
