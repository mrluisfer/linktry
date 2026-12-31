import type { Scene } from '@/motion/scene.ts';

/** One turn on its own, as in Turntable.module.css (ms). Slower than a real one, so the cover can be seen. */
const TURN = 4800;
/** Until someone touches it, the stage changes the record by itself after this many turns. */
const TURNS = 3;
/** How many times faster than the motor a hand may throw it. */
const FASTEST = 26;
/** A hand that has been still for this long lets the record go without a push (ms). */
const RESTED = 80;
/** Up to these degrees it was a touch, not a turn. */
const TOUCH = 6;
/** Far from the start of the animation, so it can also turn backwards. */
const AHEAD = 1000 * TURN;

/** The short way from one angle to another. */
const between = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/**
 * The record turns with a CSS animation, that costs nothing while nobody touches it. A hand moves that
 * same animation to where it wants, and the motor takes it back to its speed.
 */
const stage: Scene = (root, { gsap }) => {
	const deck = root.querySelector<HTMLElement>('[data-deck]')!;
	const rotor = root.querySelector<HTMLElement>('[data-rotor]')!;
	const listening = new AbortController();
	const { signal } = listening;
	const motor = { speed: 1 };
	let hand: { angle: number; time: number } | undefined;
	let push = 0;
	let turned = 0;
	let alone = true;
	let turns = 0;

	const spin = () => rotor.getAnimations()[0];
	const look = ({ clientX, clientY, timeStamp }: PointerEvent) => {
		const { left, top, width, height } = deck.getBoundingClientRect();
		const turn = Math.atan2(clientY - top - height / 2, clientX - left - width / 2);
		return { angle: (turn * 180) / Math.PI, time: timeStamp };
	};
	/** Whoever stops the record stops the party. */
	const hold = (held: boolean) => root.toggleAttribute('data-held', held);

	const take = (event: PointerEvent) => {
		const record = spin();
		if (event.button !== 0 || !record) return;
		deck.setPointerCapture(event.pointerId);
		gsap.killTweensOf(motor);
		record.currentTime = (Number(record.currentTime) % TURN) + AHEAD;
		hand = look(event);
		push = 0;
		turned = 0;
		hold(true);
	};
	const turn = (event: PointerEvent) => {
		const record = spin();
		if (!hand || !record) return;
		const now = look(event);
		const by = between(hand.angle, now.angle);
		const time = (by / 360) * TURN;
		record.currentTime = Number(record.currentTime) + time;
		push = (push + time / Math.max(now.time - hand.time, 8)) / 2;
		turned += Math.abs(by);
		hand = now;
	};
	const letGo = ({ timeStamp }: PointerEvent) => {
		if (!hand) return;
		motor.speed = timeStamp - hand.time > RESTED ? 0 : gsap.utils.clamp(-FASTEST, FASTEST, push);
		hand = undefined;
		hold(false);
		gsap.to(motor, {
			speed: 1,
			duration: 1.6,
			ease: 'power2.out',
			onUpdate: () => spin()?.updatePlaybackRate(motor.speed)
		});
	};
	deck.addEventListener('pointerdown', take, { signal });
	deck.addEventListener('pointermove', turn, { signal });
	deck.addEventListener('pointerup', letGo, { signal });
	deck.addEventListener('pointercancel', letGo, { signal });
	// After a turn the browser also sends a click, and that one is not for changing the record.
	deck.addEventListener(
		'click',
		(event) => {
			if (event.isTrusted && turned > TOUCH) event.stopPropagation();
			turned = 0;
		},
		{ signal }
	);

	const company = ({ isTrusted }: Event) => isTrusted && (alone = false);
	root.addEventListener('pointerdown', company, { signal });
	root.addEventListener('click', company, { signal });
	rotor.addEventListener(
		'animationiteration',
		() => {
			if (!alone || ++turns < TURNS) return;
			turns = 0;
			deck.click();
		},
		{ signal }
	);

	return () => {
		listening.abort();
		hold(false);
	};
};

export default stage;
