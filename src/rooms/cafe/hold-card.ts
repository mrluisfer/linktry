import { createCard, type Spot } from './card.ts';

const FRAME = 1000 / 60;
/** How far the card comes towards you at the top of a turn, in px. */
const LIFT = 78;

/** Brings a card to life. It only works while something moves, and rests as soon as it settles. */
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
	const on = (type: 'pointermove' | 'pointerdown' | 'pointerup', act: (spot: Spot) => void) =>
		holder.addEventListener(
			type,
			(event) => {
				act(spotOf(event));
				wake();
			},
			{ signal }
		);
	on('pointermove', model.lean);
	on('pointerdown', model.press);
	on('pointerup', model.letGo);
	for (const type of ['pointerleave', 'pointercancel'] as const)
		holder.addEventListener(
			type,
			() => {
				model.lean(undefined);
				wake();
			},
			{ signal }
		);

	draw();
	return {
		/** Without a place, as with the keyboard, it turns around its middle. */
		flip(at?: { clientX: number; clientY: number }) {
			model.flip(at ? spotOf(at) : { x: 0, y: 0 });
			wake();
		},
		stop() {
			listening.abort();
			cancelAnimationFrame(frame);
		}
	};
}
