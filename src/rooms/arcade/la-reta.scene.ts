import { buzz } from '@/lib/haptics.ts';
import type { Scene } from '@/motion/scene.ts';
import { MAX_SPEED, resolve, step, type Ball, type Field, type Outcome } from './ball-physics.ts';

const TAP = 5;
/** The ball cannot be carried past here: from there on, it has to fly. */
const CARRY_LIMIT = 0.6;
/** Frames the keeper takes to go up, down and back. */
const KEEPER_LAP = 210;
const RESULTS: Record<Outcome, [text: string, lang: string]> = {
	goal: ['ゴール!', 'ja'],
	save: ['Saved!', 'en'],
	play: ['Missed!', 'en']
};

const laReta: Scene = (root, { gsap, reduced, onFrame }) => {
	const button = root.querySelector<HTMLElement>('[data-ball]')!;
	const keeper = root.querySelector<HTMLElement>('[data-keeper]')!;
	const counter = root.querySelector('[data-testid=goals]')!;
	const result = root.querySelector<HTMLElement>('[data-result]')!;

	let field: Field;
	let home: Ball;
	let ball: Ball;
	let turn = 0;
	let time = 0;
	let goals = 0;
	let hand: { x: number; y: number; at: number; moved: number } | null = null;

	const keeperY = () => field.h * (0.45 + 0.13 * Math.sin((time / KEEPER_LAP) * Math.PI * 2));
	const placeKeeper = () => gsap.set(keeper, { y: keeperY() - field.h * 0.45 });
	const draw = () => gsap.set(button, { x: ball.x - home.x, y: ball.y - home.y, rotation: turn });
	const goHome = () => {
		ball = { ...home };
		draw();
	};
	const measure = () => {
		field = { w: root.clientWidth, h: root.clientHeight, size: button.offsetWidth };
		home = { x: button.offsetLeft, y: button.offsetTop, vx: 0, vy: 0 };
		placeKeeper();
		goHome();
	};

	const announce = (outcome: Outcome) => {
		const [text, lang] = RESULTS[outcome];
		result.textContent = text;
		result.lang = lang;
		gsap.killTweensOf(result);
		if (reduced) gsap.set(result, { opacity: 1 });
		else {
			gsap.fromTo(
				result,
				{ opacity: 1, scale: 0.2, rotation: -14 },
				{ scale: 1, rotation: -6, duration: 0.55, ease: 'back.out(3)' }
			);
		}
		gsap.to(result, { opacity: 0, delay: 1, duration: reduced ? 0 : 0.3 });
	};

	const score = () => {
		goals += 1;
		counter.textContent = String(goals);
		buzz([20, 30, 60]);
		announce('goal');
	};

	const fly = (_time: number, delta: number) => {
		const next = step(ball, keeperY(), field, Math.min(delta / (1000 / 60), 3));
		turn += (next.ball.x - ball.x) * 2;
		ball = next.ball;
		if (next.outcome === 'save') buzz(10);
		if (next.outcome === 'goal') {
			score();
			goHome();
		}
		if (ball.vx === 0 && ball.vy === 0) gsap.ticker.remove(fly);
		draw();
	};

	/** The flight ends on its own, so it also works while the building is paused. */
	const shoot = (vx: number, vy: number) => {
		const limit = gsap.utils.clamp(-MAX_SPEED, MAX_SPEED);
		ball = { ...ball, vx: limit(vx), vy: limit(vy) };
		if (!reduced) {
			gsap.ticker.add(fly);
			return;
		}
		// He waits somewhere else for each shot: standing still, he would stop every tap on a phone.
		time = gsap.utils.random(0, KEEPER_LAP);
		placeKeeper();
		const outcome = resolve(ball, keeperY(), field);
		if (outcome === 'goal') score();
		else announce(outcome);
		goHome();
	};

	const grab = (event: PointerEvent) => {
		button.setPointerCapture(event.pointerId);
		gsap.ticker.remove(fly);
		ball = { ...ball, vx: 0, vy: 0 };
		hand = { x: event.clientX, y: event.clientY, at: event.timeStamp, moved: 0 };
	};
	const carry = (event: PointerEvent) => {
		if (!hand) return;
		const frames = Math.max(8, event.timeStamp - hand.at) / (1000 / 60);
		const dx = event.clientX - hand.x;
		const dy = event.clientY - hand.y;
		ball = {
			x: gsap.utils.clamp(0, field.w * CARRY_LIMIT, ball.x + dx),
			y: gsap.utils.clamp(0, field.h - field.size, ball.y + dy),
			vx: ball.vx * 0.4 + (dx / frames) * 0.6,
			vy: ball.vy * 0.4 + (dy / frames) * 0.6
		};
		const moved = hand.moved + Math.abs(dx) + Math.abs(dy);
		hand = { x: event.clientX, y: event.clientY, at: event.timeStamp, moved };
		draw();
	};
	const release = () => {
		if (!hand) return;
		const { moved } = hand;
		hand = null;
		if (moved >= TAP) shoot(ball.vx, ball.vy);
		else button.addEventListener('click', kick, { once: true });
	};
	const kick = () => {
		buzz(12);
		shoot(17, gsap.utils.random(-3.5, 3.5));
	};
	/** Enter, Space and screen readers click without touching: no pointer came before. */
	const click = (event: MouseEvent) => {
		if (event.detail === 0) kick();
	};

	measure();
	onFrame((dt) => {
		time += dt;
		placeKeeper();
	});

	button.addEventListener('pointerdown', grab);
	button.addEventListener('pointermove', carry);
	button.addEventListener('pointerup', release);
	button.addEventListener('pointercancel', release);
	button.addEventListener('click', click);
	const resized = new ResizeObserver(measure);
	resized.observe(root);

	return () => {
		gsap.ticker.remove(fly);
		resized.disconnect();
		button.removeEventListener('pointerdown', grab);
		button.removeEventListener('pointermove', carry);
		button.removeEventListener('pointerup', release);
		button.removeEventListener('pointercancel', release);
		button.removeEventListener('click', click);
		button.removeEventListener('click', kick);
	};
};

export default laReta;
