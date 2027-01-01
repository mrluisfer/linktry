import { film, type Film, type Reel } from '@/motion/film.ts';
import type { Scene } from '@/motion/scene.ts';
import { BAR, BARS, CODE, GAP } from './bars.ts';

const SORTED = BARS.toSorted((a, b) => a - b);
/** Lines that fit from top to bottom, and how thick each one is. */
const LINES = 6.2;
const LINE = 11;
/** How many times a second the places of the bars are written down. */
const RATE = 30;
const DEGREES = 180 / Math.PI;

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** A bar with round ends, lying with its middle in a point. */
function capsule([x, y]: readonly [number, number], long: number, thick: number): string {
	const round = Math.min(long, thick) / 2;
	const half = long / 2 - round;
	const [from, to, top, end] = [x - half, x + half, y - thick / 2, y + thick / 2].map((side) =>
		side.toFixed(2)
	);
	const turn = `A${round.toFixed(2)} ${round.toFixed(2)} 0 0 1`;
	return `path("M${from} ${top}H${to}${turn} ${to} ${end}H${from}${turn} ${from} ${top}Z")`;
}

/**
 * Shuffles the bars, sorts them and lays them down as code. Then, again. A bar and its line are the
 * same piece all the way: only its place, its turn and its cut change, so its ends stay round.
 */
const leetcode: Scene = (root, { gsap, onActive }) => {
	const stage = root.querySelector<HTMLElement>('[data-stage]')!;
	const more = root.querySelector<HTMLElement>('[data-more]')!;
	const colors = root.querySelectorAll<HTMLElement>('[data-color]');
	const bars = [...root.querySelectorAll<HTMLElement>('[data-bar]')];
	const asDrawn = bars.map((bar) => bar.style.cssText);
	/** `height` counts while it stands, and `code` goes from 0, standing, to 1, a line of code. */
	const pieces = BARS.map((height) => ({ height, code: 0, color: 0 }));
	const rest = { more: 0 };

	let width = 0;
	let height = 0;
	let box = 0;
	/** Where a bar is now, and what shows of it. */
	const place = (i: number): Keyframe => {
		const piece = pieces[i]!;
		const line = CODE[i]!;
		const thick = (BAR / 100) * width;
		const tall = Math.max(thick, (piece.height / 100) * height);
		const long = (line.width / 100) * width;
		const x = mix(
			((BAR + GAP) * i * width) / 100 + thick / 2,
			(line.indent / 100) * width + long / 2,
			piece.code
		);
		const y = mix(height - tall / 2, (i / LINES) * height + LINE / 2, piece.code);
		const turn = (piece.code - 1) * 90;
		// Its square goes from pixel to pixel, and its cut takes what is left. Between two of them, the graphics card
		// would blur its edges.
		const [left, top] = [Math.round(x), Math.round(y)];
		const [cos, sin] = [Math.cos(turn / DEGREES), Math.sin(turn / DEGREES)];
		const middle = [
			box / 2 + (x - left) * cos + (y - top) * sin,
			box / 2 - (x - left) * sin + (y - top) * cos
		] as const;
		return {
			transform: `translate(${left - box / 2}px, ${top - box / 2}px) rotate(${turn.toFixed(2)}deg)`,
			clipPath: capsule(middle, mix(tall, long, piece.code), mix(thick, LINE, piece.code))
		};
	};

	const story = () => {
		const mess = gsap.utils.shuffle([...BARS]);
		return (
			gsap
				.timeline({ paused: true })
				// A mess
				.to(pieces, {
					height: (i: number) => mess[i]!,
					duration: 0.5,
					ease: 'power2.inOut',
					stagger: 0.03
				})
				// Order
				.to(
					pieces,
					{
						height: (i: number) => SORTED[i]!,
						duration: 0.45,
						ease: 'back.out(2)',
						stagger: 0.16
					},
					'+=0.5'
				)
				// Code, and only now some color
				.to(pieces, { code: 1, duration: 0.8, ease: 'power3.inOut', stagger: 0.08 }, '+=0.6')
				.to(pieces, { color: 1, duration: 0.45, stagger: 0.08 }, '<0.3')
				.to(rest, { more: 1, duration: 0.5 }, '-=0.35')
				// And back to work
				.to(rest, { more: 0, duration: 0.3 }, '+=2.4')
				.to(pieces, { code: 0, duration: 0.7, ease: 'power3.inOut', stagger: 0.05 }, '<')
				.to(pieces, { color: 0, duration: 0.4, stagger: 0.05 }, '<')
		);
	};

	let active = false;
	let lap = story();
	let shown: Film | undefined;

	/** Writes the whole lap down and goes on with it from `time`. The next one is another mess. */
	const shoot = (time = 0) => {
		const frames = Math.ceil(lap.duration() * RATE);
		const looks = Array.from({ length: frames + 1 }, (_, frame) => {
			lap.time(frame / RATE);
			return [
				...pieces.map((_, i) => place(i)),
				...pieces.map(({ color }) => ({ opacity: color })),
				{ opacity: rest.more }
			];
		});
		const reels = [...bars, ...colors, more].map((thing, i): Reel => [
			thing,
			looks.map((all) => all[i]!)
		]);
		const before = shown;
		shown = film(reels, {
			seconds: frames / RATE,
			onEnd() {
				lap = story();
				shoot();
			}
		});
		shown.play(time);
		before?.stop();
	};

	const measure = () => {
		if (width === stage.clientWidth && height === stage.clientHeight) return;
		width = stage.clientWidth;
		height = stage.clientHeight;
		// An even number of pixels, so that its middle is one of them.
		box = Math.ceil(Math.max(width, height) * 0.55) * 2;
		const time = shown?.time ?? 0;
		shown?.stop();
		shown = undefined;
		lap.time(time);
		bars.forEach(({ style }, i) => {
			style.cssText = `inset: 0 auto auto 0; width: ${box}px; height: ${box}px; border-radius: 0;`;
			Object.assign(style, place(i));
		});
		if (active) shoot(time);
	};
	const size = new ResizeObserver(measure);
	size.observe(stage);
	measure();

	onActive((now) => {
		active = now;
		if (!active) shown?.pause();
		else if (shown) shown.play();
		else shoot(lap.time());
	});

	return () => {
		size.disconnect();
		shown?.stop();
		bars.forEach((bar, i) => (bar.style.cssText = asDrawn[i]!));
		for (const { style } of [...colors, more]) style.opacity = '';
	};
};

export default leetcode;
