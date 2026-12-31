import type { Scene } from '@/motion/scene.ts';
import { BAR, BARS, CODE, GAP } from './bars.ts';

const SORTED = BARS.toSorted((a, b) => a - b);
/** Lines that fit from top to bottom, and how thick each one is. */
const LINES = 6.2;
const LINE = 11;

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * Shuffles the bars, sorts them and lays them down as code. Then, again. A bar and its line are the
 * same piece all the way: only its place, its turn and its cut change, so its ends stay round.
 */
const leetcode: Scene = (root, { gsap, loop }) => {
	const stage = root.querySelector<HTMLElement>('[data-stage]')!;
	const more = root.querySelector('[data-more]');
	const colors = root.querySelectorAll('[data-color]');
	const bars = [...root.querySelectorAll<HTMLElement>('[data-bar]')];
	const asDrawn = bars.map((bar) => bar.style.cssText);
	/** `height` counts while it stands, and `code` goes from 0, standing, to 1, a line of code. */
	const pieces = BARS.map((height) => ({ height, code: 0 }));

	let width = 0;
	let height = 0;
	let box = 0;
	const draw = () => {
		for (const [i, piece] of pieces.entries()) {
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
			const sides = (box - mix(tall, long, piece.code)) / 2;
			const edges = (box - mix(thick, LINE, piece.code)) / 2;
			const { style } = bars[i]!;
			style.transform = `translate(${(x - box / 2).toFixed(2)}px, ${(y - box / 2).toFixed(2)}px) rotate(${(piece.code - 1) * 90}deg)`;
			style.clipPath = `inset(${edges.toFixed(2)}px ${sides.toFixed(2)}px round 99px)`;
		}
	};
	const measure = () => {
		width = stage.clientWidth;
		height = stage.clientHeight;
		box = Math.max(width, height) * 1.1;
		for (const { style } of bars) {
			style.cssText = `inset: 0 auto auto 0; width: ${box}px; height: ${box}px; border-radius: 0;`;
		}
		draw();
	};
	const size = new ResizeObserver(measure);
	size.observe(stage);
	measure();

	let order = BARS;
	loop(
		gsap
			.timeline({ repeat: -1, repeatRefresh: true, onUpdate: draw })
			// A mess
			.to(pieces, {
				height: (i: number) => {
					if (i === 0) order = gsap.utils.shuffle([...BARS]);
					return order[i]!;
				},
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
			.to(colors, { opacity: 1, duration: 0.45, stagger: 0.08 }, '<0.3')
			.to(more, { opacity: 1, duration: 0.5 }, '-=0.35')
			// And back to work
			.to(more, { opacity: 0, duration: 0.3 }, '+=2.4')
			.to(pieces, { code: 0, duration: 0.7, ease: 'power3.inOut', stagger: 0.05 }, '<')
			.to(colors, { opacity: 0, duration: 0.4, stagger: 0.05 }, '<')
	);

	return () => {
		size.disconnect();
		bars.forEach((bar, i) => (bar.style.cssText = asDrawn[i]!));
	};
};

export default leetcode;
