import { buzz } from '@/lib/haptics.ts';
import type { Scene } from '@/motion/scene.ts';

/** The tip of the spout, in the coordinates of the drawing: the pot turns around it. */
const TIP = { x: 235, y: 148 };
/** The middle of each cup. */
const CUPS = [66, 160];
/** How far the pot goes up: to pour, and to cross over a cup without dragging iron on it. */
const POUR = -16;
const CROSS = [-58, -38];
/** Px from the rim of a cup to its tea. A sip takes one step down. */
const FULL = 2;
const SIP = 5;
/** What the stream travels to come into view, and again to leave it. */
const STREAM = 96;
/** Seconds: from one word to the next, and what each one lasts. */
const TURN = 2.5;
const WORD = 3.4;
/** When the pot is back on its stand. */
const HOME = 5;
/** An instant of the talk with something on show, to start and to rest on. */
const HELLO = 1.9;

/** Two cups that talk, and drink while the other one speaks. When they run dry, or on a click, more tea. */
const tea: Scene = (root, { gsap, reduced, loop, onFrame }) => {
	const find = <T extends Element = SVGGElement>(name: string) =>
		root.querySelector<T>(`[data-${name}]`)!;
	const all = (name: string) => [...root.querySelectorAll<SVGGElement>(`[data-${name}]`)];
	const button = find<HTMLButtonElement>('pour');
	const served = find<HTMLElement>('served');
	const [pot, handle, breath] = [find('pot'), find('handle'), find('breath')];
	const [fall, stream, talk] = [find('fall'), find('stream'), find('talk')];
	const cups = all('cup');
	const teas = all('tea');
	const words = all('word').map((word) => ({
		word,
		dots: word.querySelector('[data-dots]')!,
		topic: word.querySelector('[data-topic]')!
	}));

	if (reduced) {
		// Without the trip: they change the subject at once.
		let subject = 0;
		const next = () => {
			buzz(8);
			subject = (subject + 2) % words.length;
			words.forEach(({ word }, i) =>
				gsap.set(word, { autoAlpha: i === subject || i === subject + 1 ? 1 : 0 })
			);
			served.textContent = 'More tea, and more to talk about.';
		};
		button.addEventListener('click', next);
		return () => button.removeEventListener('click', next);
	}

	const depth = [FULL, FULL];
	let serving = false;
	let sipping: gsap.core.Timeline | undefined;
	/** Tea that nobody asked for: it waits when the room rests, as the talk does. */
	let unasked: gsap.core.Timeline | undefined;

	gsap.set(pot, { svgOrigin: `${TIP.x} ${TIP.y}` });
	gsap.set(handle, { svgOrigin: '318 150' });
	gsap.set(stream, { y: -STREAM });
	gsap.set(cups, { svgOrigin: '0 42' });
	gsap.set(teas, { svgOrigin: '0 0' });

	/** The deeper the tea, the less of it fits between the walls. */
	const fill = (side: number, to: number) => {
		depth[side] = to;
		return { y: to, scale: 1 - (to - FULL) * 0.014 };
	};

	const sip = (side: number) => {
		if (serving) return;
		const lean = side ? 11 : -11;
		sipping = gsap
			.timeline()
			.to(cups[side]!, { y: -20, rotation: lean, duration: 0.55, ease: 'power2.out' })
			.to(teas[side]!, { ...fill(side, depth[side]! + SIP), duration: 0.5 }, 0.5)
			.to(cups[side]!, { y: 0, rotation: 0, duration: 0.5, ease: 'power2.inOut' }, 1.05);
	};

	const chat = gsap.timeline({ repeat: -1 });
	const done = (words.length - 1) * TURN + WORD + 0.2;

	const serve = (asked: boolean) => {
		if (serving) return;
		serving = true;
		sipping?.kill();
		const story = gsap
			.timeline()
			.to(talk, { opacity: 0, duration: 0.25 }, 0)
			.to(cups, { y: 0, rotation: 0, duration: 0.3 }, 0)
			.to(breath, { opacity: 0, duration: 0.25 }, 0)
			.call(() => void chat.time(done + 0.1, true), undefined, 0.25);

		/** Tilts the pot. The handle hangs from its rings, so it arrives a little later. */
		const tilt = (rotation: number, how: gsap.TweenVars, at: number) =>
			story
				.to(pot, { rotation, ...how }, at)
				.to(handle, { rotation: rotation * -0.22, ...how }, at + 0.06);

		CUPS.forEach((x, side) => {
			const at = 0.1 + side * 2.15;
			const across = side ? 0.6 : 0.95;
			const ready = at + across - 0.12;
			story
				.to(pot, { y: CROSS[side], duration: 0.4, ease: 'sine.out' }, at - side * 0.12)
				.to(pot, { x: x + 1 - TIP.x, duration: across, ease: 'power2.inOut' }, at)
				.to(pot, { y: POUR, duration: 0.42, ease: 'sine.inOut' }, ready);
			tilt(-36, { duration: 0.42, ease: 'power2.inOut' }, ready);
			story
				.set(fall, { x }, ready)
				.fromTo(
					stream,
					{ y: -STREAM },
					{ y: 0, duration: 0.18, ease: 'power1.in', immediateRender: false },
					ready + 0.34
				)
				.to(teas[side]!, { ...fill(side, FULL), duration: 1, ease: 'sine.out' }, ready + 0.5)
				.fromTo(
					teas[side]!.querySelectorAll('[data-ring]'),
					{ scale: 0.1, opacity: 0.9, svgOrigin: '0 0' },
					{ scale: 1, opacity: 0, duration: 0.55, stagger: { each: 0.27, repeat: 2 } },
					ready + 0.46
				)
				.to(stream, { y: STREAM, duration: 0.2, ease: 'power1.in' }, ready + 1.24);
			tilt(side ? 0 : -20, { duration: 0.5, ease: 'power2.inOut' }, ready + 1.2);
		});

		story
			.to(pot, { x: 0, duration: 0.8, ease: 'power2.inOut' }, 4.1)
			.to(pot, { y: 0, duration: 0.42, ease: 'power2.in' }, 4.55)
			.to(handle, { rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }, 4.95)
			.call(
				() => {
					serving = false;
					// Back to the first word, or to a talk on show if everything is paused.
					chat.time(chat.paused() ? HELLO : 0, true);
					served.textContent = asked ? 'Two cups of tea, poured.' : '';
				},
				undefined,
				HOME
			)
			.to([talk, breath], { opacity: 1, duration: 0.3 }, HOME);
		if (!asked) unasked = story.pause();
	};

	words.forEach(({ word, dots, topic }, i) => {
		const at = i * TURN;
		chat
			.fromTo(
				word,
				{ scale: 0.1, y: 30, autoAlpha: 0, svgOrigin: '0 133' },
				{ scale: 1, y: 0, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.6)' },
				at
			)
			.fromTo(dots, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12 }, at + 1.15)
			.fromTo(
				dots.children,
				{ y: 0 },
				{ y: -6, duration: 0.17, ease: 'sine.out', stagger: { each: 0.11, repeat: 3, yoyo: true } },
				at + 0.35
			)
			.fromTo(
				topic,
				{ scale: 0, rotation: -24, svgOrigin: '0 95' },
				{ scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.2)' },
				at + 1.2
			)
			.call(sip, [1 - (i % 2)], at + 1.5)
			// Words leave as the steam does.
			.to(word, { y: -36, autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, at + WORD - 0.6);
	});
	// The rest of its time is for the pot, which sends it back to the first word when it is done.
	chat.call(serve, [false], done).to({}, { duration: 12 }, done);
	chat.time(HELLO, true);
	loop(chat);
	onFrame((dt) => {
		if (unasked && unasked.time(unasked.time() + dt / 60).progress() === 1) unasked = undefined;
	});

	const onClick = () => {
		buzz(8);
		serve(true);
	};
	button.addEventListener('click', onClick);
	return () => button.removeEventListener('click', onClick);
};

export default tea;
