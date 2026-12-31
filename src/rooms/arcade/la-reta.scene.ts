import { buzz } from '@/lib/haptics.ts';
import type { Scene } from '@/motion/scene.ts';
import {
	GOAL,
	KEEPER_LAP,
	MAX_SPEED,
	MAX_SPIN,
	guard,
	isComing,
	kick,
	patrol,
	resolve,
	step,
	type Ball,
	type Field,
	type Outcome
} from './ball-physics.ts';

const TAP = 5;
/** The ball cannot be carried past here: from there on, it has to fly. */
const CARRY_LIMIT = 0.6;
/** A finger that stops for this long, in milliseconds, puts the ball down instead of throwing it. */
const STILL = 90;
/** Seconds into the party when it ends: the word leaves, and then the ball is back. */
const LAST_CALL = 1.45;
const BALL_BACK = 1.75;
type Mood = 'ready' | 'happy' | 'sad';

const laReta: Scene = (root, { gsap, reduced, onFrame }) => {
	const find = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(name)!;
	const button = find('[data-ball]');
	const body = find('[data-body]');
	const skin = find('[data-squash]');
	const roll = find<SVGElement>('[data-roll]');
	const shadow = find('[data-shadow]');
	const net = find('[data-net]');
	const posts = root.querySelectorAll<HTMLElement>('[data-post]');
	const keeper = find<SVGElement>('[data-keeper]');
	const pose = find<SVGElement>('[data-pose]');
	const eyes = find<SVGElement>('[data-eyes]');
	const [backArm, frontArm] = root.querySelectorAll<SVGElement>('[data-arm]');
	const legs = root.querySelectorAll<SVGElement>('[data-leg]');
	const counter = find('[data-testid=goals]');
	const board = find('[data-board]');
	const result = find('[data-result]');
	const pitch = find('[data-pitch]');
	const bursts = root.querySelectorAll<HTMLElement>('[data-burst]');
	const rays = find('[data-rays]');
	const shout = find('[data-shout]');
	const first = find('[data-first]');
	const stretch = find('[data-stretch]');
	const note = find('[data-note]');
	const english = find('[data-english]');
	const last = find('[data-last]');
	const papers = root.querySelectorAll<HTMLElement>('[data-paper]');
	const { clamp, random } = gsap.utils;

	let field: Field;
	let home: Ball;
	let ball: Ball;
	let turn = 0;
	let time = 0;
	let goals = 0;
	let flying = false;
	let played = false;
	/** The ball is in the net, and the party goes on. */
	let netted = false;
	let hand: { x: number; y: number; at: number; moved: number } | null = null;
	let celebration: gsap.core.Timeline | null = null;

	/* ---------- the keeper ---------- */

	const him = { y: 0, lean: 0, reach: 0, stride: 0 };

	const setMood = (mood: Mood, seconds = 1.5) => {
		keeper.dataset.mood = mood;
		gsap.killTweensOf(setMood);
		if (mood !== 'ready') gsap.delayedCall(seconds, setMood, ['ready']);
	};

	const drawKeeper = () => {
		const { lean, reach, stride } = him;
		const breath = Math.sin(time / 9);
		gsap.set(keeper, { y: him.y - field.h * 0.45 });
		gsap.set(pose, {
			y: -Math.abs(Math.sin(stride)) * 3,
			rotation: lean * 9,
			scaleY: 1 + breath * 0.012 + reach * 0.05,
			svgOrigin: '44 96'
		});
		gsap.set(frontArm!, { rotation: 8 + breath * 5 + reach * 58, svgOrigin: '32 46' });
		gsap.set(backArm!, { rotation: 6 - breath * 5 - reach * 78, svgOrigin: '57 46' });
		legs.forEach((leg, i) => {
			const side = i === 0 ? 1 : -1;
			gsap.set(leg, {
				rotation: side * (Math.sin(stride) * 13 - reach * 14),
				svgOrigin: `${i === 0 ? 51 : 38} 70`
			});
		});
		const look = {
			x: ball.x + field.size / 2 - (field.w - 80),
			y: ball.y + field.size / 2 - (him.y - field.h * 0.06)
		};
		const far = Math.hypot(look.x, look.y) || 1;
		gsap.set(eyes, { x: (look.x / far) * 2.8, y: (look.y / far) * 2.4 });
	};

	const moveKeeper = (dt: number) => {
		if (dt <= 0) return;
		time += dt;
		const y = guard(him.y, ball, field, time, dt);
		const ease = 1 - 0.8 ** dt;
		him.lean += ((him.y - y) / dt / 1.9 - him.lean) * ease;
		him.reach += (Number(isComing(ball, field)) - him.reach) * ease;
		him.stride += Math.abs(him.y - y) * 0.16;
		him.y = y;
		drawKeeper();
	};

	/* ---------- the ball ---------- */

	const draw = () => {
		const height = Math.min(1, Math.hypot(ball.vx, ball.vy) / MAX_SPEED);
		gsap.set(button, { x: ball.x - home.x, y: ball.y - home.y });
		gsap.set(roll, { rotation: turn });
		if (reduced) return;
		gsap.set(body, { scale: 1 + height * 0.16 });
		gsap.set(shadow, { x: height * 12, y: height * 16, opacity: 1 - height * 0.45 });
	};

	/** Still on the grass: the moment to ask for a kick. */
	const rest = () => {
		flying = false;
		gsap.ticker.remove(fly);
		button.dataset.rest = played ? '' : 'new';
	};

	const goHome = () => {
		netted = false;
		ball = { ...home };
		draw();
		rest();
	};

	const wake = () => {
		played = true;
		delete button.dataset.rest;
	};

	const squash = (sideways: boolean) => {
		gsap.fromTo(skin, sideways ? { scaleX: 0.7, scaleY: 1.18 } : { scaleX: 1.18, scaleY: 0.7 }, {
			scaleX: 1,
			scaleY: 1,
			duration: 0.5,
			ease: 'elastic.out(1, 0.4)',
			overwrite: 'auto'
		});
	};

	const hush = () => gsap.set([result, shout], { opacity: 0 });

	/** Without the trip, a word says what came of the shot. */
	const say = (outcome: Outcome) => {
		result.textContent = outcome === 'goal' ? '' : outcome === 'save' ? 'Saved!' : 'Missed!';
		gsap.set(result, { opacity: 1 });
		gsap.set(shout, { opacity: Number(outcome === 'goal') });
		gsap.killTweensOf(hush);
		gsap.delayedCall(1.2, hush);
	};

	const score = () => {
		goals += 1;
		counter.textContent = String(goals);
		buzz([30, 40, 30, 40, 140]);
		setMood('sad', BALL_BACK);
	};

	/** The post shakes the way it was hit, and the net with it. */
	const ring = (before: Ball) => {
		const below = ball.y + field.size / 2 > (field.h * (GOAL.from + GOAL.to)) / 2;
		const strength = Math.min(1, Math.hypot(before.vx, before.vy) / 12);
		const push = { x: before.vx - ball.vx, y: before.vy - ball.vy };
		const far = Math.hypot(push.x, push.y) || 1;
		buzz(18);
		gsap.fromTo(
			posts[Number(below)]!,
			{ x: (push.x / far) * 7 * strength, y: (push.y / far) * 7 * strength },
			{ x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.18)', overwrite: true }
		);
		gsap.fromTo(
			net,
			{ skewY: (below ? 5 : -5) * strength },
			{ skewY: 0, duration: 0.8, ease: 'elastic.out(1.2, 0.2)', overwrite: 'auto' }
		);
	};

	const circle = (radius: number, x: number, y: number) => `circle(${radius}px at ${x}px ${y}px)`;

	/**
	 * The net catches the ball and the pitch lights up from there. The word stretches from one side to
	 * the other under a rain of paper, and the light closes on the spot where the ball drops again.
	 */
	const celebrate = () => {
		celebration?.progress(1);
		netted = true;
		flying = false;
		gsap.ticker.remove(fly);
		const { w, h, size } = field;
		const far = Math.hypot(w, h);
		const mouth = [w - 30, ball.y + size / 2] as const;
		const spot = [home.x + size / 2, home.y + size / 2] as const;
		const party = gsap.timeline({
			onComplete: () => {
				celebration = null;
			}
		});
		celebration = party;

		party
			.to(button, {
				x: '+=16',
				y: `+=${clamp(-10, 10, (ball.vy / ball.vx) * 16)}`,
				duration: 0.16,
				ease: 'power3.out'
			})
			.fromTo(
				net,
				{ scaleX: 1 },
				{ scaleX: 1.5, duration: 0.14, ease: 'power3.out', yoyo: true, repeat: 1 },
				0
			)
			.fromTo(
				pitch,
				{ x: w * 0.014, scale: 1.035 },
				{ x: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.3)' },
				0
			)
			.fromTo(
				board,
				{ scale: 1.5, rotation: -5 },
				{ scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' },
				0
			);

		party
			.fromTo(
				bursts,
				{ clipPath: circle(0, ...mouth) },
				{ clipPath: circle(far, ...mouth), duration: 0.5, ease: 'power2.out', stagger: 0.08 },
				0
			)
			.fromTo(rays, { rotation: 0 }, { rotation: 22, duration: BALL_BACK + 0.4, ease: 'none' }, 0)
			.fromTo(
				bursts,
				{ clipPath: circle(far, ...spot) },
				{
					clipPath: circle(0, ...spot),
					duration: 0.5,
					ease: 'power2.inOut',
					stagger: { each: 0.08, from: 'end' },
					immediateRender: false
				},
				LAST_CALL
			);

		party
			.set(shout, { opacity: 1, x: 0, skewX: 0 }, 0)
			.fromTo(shout, { scale: 0.92 }, { scale: 1.03, duration: LAST_CALL, ease: 'power2.out' }, 0)
			.fromTo(
				first,
				{ scale: 2.4, rotation: -20, opacity: 0 },
				{ scale: 1, rotation: 0, opacity: 1, duration: 0.26, ease: 'back.out(1.8)' },
				0
			)
			.fromTo(
				[note, last],
				{ x: -stretch.offsetWidth },
				{ x: 0, duration: 0.75, ease: 'expo.out' },
				0.2
			)
			.fromTo(last, { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.2)
			.fromTo(
				english,
				{ scale: 0, rotation: 8 },
				{ scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.5)' },
				0.42
			)
			// The voice trembles while it holds the note.
			.fromTo(
				shout,
				{ y: -2 },
				{ y: 2, duration: 0.05, ease: 'sine.inOut', yoyo: true, repeat: 23 },
				0.2
			)
			.to(shout, { x: w * 1.2, skewX: -16, duration: 0.36, ease: 'power3.in' }, LAST_CALL)
			.set(shout, { opacity: 0 });

		for (const paper of papers) {
			const flight = random(1.5, 2.3);
			const top = random(0.12, 0.5) * h;
			party
				.fromTo(
					paper,
					{ x: 0, scale: random(0.8, 1.3), opacity: 1, rotation: random(0, 360) },
					{
						x: -random(0, 0.95) * w,
						rotation: random(-540, 540),
						duration: flight,
						ease: 'power3.out'
					},
					0
				)
				.fromTo(paper, { rotationX: 0 }, { rotationX: random(500, 1300), duration: flight }, 0)
				.fromTo(
					paper,
					{ y: mouth[1] - h * 0.45 },
					{ y: -top, duration: flight * 0.28, ease: 'power2.out' },
					0
				)
				.to(paper, { y: h * 0.6, duration: flight * 0.72, ease: 'power1.in' }, flight * 0.28)
				.set(paper, { opacity: 0 });
		}

		party
			.to(body, { scale: 0, duration: 0.22, ease: 'back.in(2)' }, LAST_CALL)
			.to(shadow, { opacity: 0, duration: 0.2 }, LAST_CALL)
			.call(goHome, [], BALL_BACK)
			.fromTo(
				body,
				{ y: -90, scale: 1 },
				{ y: 0, duration: 0.7, ease: 'bounce.out', immediateRender: false },
				BALL_BACK
			);
	};

	/** Whoever wants to go on playing does not wait: a touch anywhere on the pitch ends the party. */
	const hurry = () => {
		if (netted) celebration?.timeScale(4);
	};

	const fly = (_time: number, delta: number) => {
		const dt = Math.min(delta / (1000 / 60), 3);
		const before = ball;
		const next = step(ball, him.y, field, dt);
		ball = next.ball;
		turn += (ball.x - before.x) * 2;
		moveKeeper(dt);
		draw();
		if (next.outcome === 'goal') {
			score();
			celebrate();
			return;
		}
		if (next.outcome === 'post') ring(before);
		if (next.outcome === 'save') {
			buzz(10);
			setMood('happy');
			gsap.fromTo(
				keeper,
				{ x: 9 },
				{ x: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' }
			);
		}
		const hitSide = Math.sign(ball.vx) !== Math.sign(before.vx) && Math.abs(before.vx) > 3;
		const hitEdge = Math.sign(ball.vy) !== Math.sign(before.vy) && Math.abs(before.vy) > 3;
		if (hitSide || hitEdge) squash(hitSide);
		if (ball.vx === 0 && ball.vy === 0) rest();
	};

	/** The flight ends on its own, so it also works while the building is paused. */
	const shoot = (shot: Ball) => {
		const speed = clamp(-MAX_SPEED, MAX_SPEED);
		ball = { ...shot, vx: speed(shot.vx), vy: speed(shot.vy) };
		wake();
		if (!reduced) {
			if (!flying) gsap.ticker.add(fly);
			flying = true;
			return;
		}
		// He waits somewhere else for each shot: standing still, he would stop every tap on a phone.
		time = random(0, KEEPER_LAP);
		him.y = patrol(time, field);
		const outcome = resolve(ball, him.y, field);
		if (outcome === 'goal') score();
		else setMood('happy');
		say(outcome);
		goHome();
		drawKeeper();
	};

	/* ---------- the visitor ---------- */

	const grab = (event: PointerEvent) => {
		// In the net it belongs to nobody.
		if (netted) return;
		button.setPointerCapture(event.pointerId);
		gsap.ticker.remove(fly);
		flying = false;
		wake();
		ball = { ...ball, vx: 0, vy: 0, spin: 0 };
		hand = { x: event.clientX, y: event.clientY, at: event.timeStamp, moved: 0 };
	};
	const carry = (event: PointerEvent) => {
		if (!hand) return;
		const frames = Math.max(8, event.timeStamp - hand.at) / (1000 / 60);
		const dx = event.clientX - hand.x;
		const dy = event.clientY - hand.y;
		const vx = ball.vx * 0.4 + (dx / frames) * 0.6;
		const vy = ball.vy * 0.4 + (dy / frames) * 0.6;
		// A curved flick bends the shot: the path goes on turning the way the finger was turning.
		const bend = Math.atan2(ball.vx * vy - ball.vy * vx, ball.vx * vx + ball.vy * vy) / frames;
		ball = {
			x: clamp(0, field.w * CARRY_LIMIT, ball.x + dx),
			y: clamp(0, field.h - field.size, ball.y + dy),
			vx,
			vy,
			spin: clamp(-MAX_SPIN, MAX_SPIN, ball.spin * 0.6 + bend * 0.2)
		};
		turn += dx * 2;
		const moved = hand.moved + Math.abs(dx) + Math.abs(dy);
		hand = { x: event.clientX, y: event.clientY, at: event.timeStamp, moved };
		draw();
	};
	const release = (event: PointerEvent) => {
		if (!hand) return;
		const { moved, at } = hand;
		hand = null;
		if (moved < TAP) button.addEventListener('click', tap, { once: true });
		else if (event.timeStamp - at < STILL) shoot(ball);
		else {
			ball = { ...ball, vx: 0, vy: 0, spin: 0 };
			draw();
			rest();
		}
	};
	const tap = () => {
		buzz(12);
		if (netted) celebration?.progress(1);
		shoot(kick(ball, field, Math.random(), Math.random()));
	};
	/** Enter, Space and screen readers click without touching: no pointer came before. */
	const click = (event: MouseEvent) => {
		if (event.detail === 0) tap();
	};

	const measure = () => {
		field = { w: root.clientWidth, h: root.clientHeight, size: button.offsetWidth };
		home = { x: button.offsetLeft, y: button.offsetTop, vx: 0, vy: 0, spin: 0 };
		celebration?.progress(1);
		him.y = clamp(field.h * GOAL.from, field.h * GOAL.to, patrol(time, field));
		goHome();
		drawKeeper();
	};

	measure();
	onFrame((dt) => {
		if (!flying) moveKeeper(dt);
	});

	button.addEventListener('pointerdown', grab);
	button.addEventListener('pointermove', carry);
	button.addEventListener('pointerup', release);
	button.addEventListener('pointercancel', release);
	button.addEventListener('click', click);
	root.addEventListener('pointerdown', hurry);
	const resized = new ResizeObserver(measure);
	resized.observe(root);

	return () => {
		celebration?.progress(1);
		gsap.ticker.remove(fly);
		gsap.killTweensOf([setMood, hush]);
		resized.disconnect();
		delete button.dataset.rest;
		keeper.dataset.mood = 'ready';
		counter.textContent = '0';
		button.removeEventListener('pointerdown', grab);
		button.removeEventListener('pointermove', carry);
		button.removeEventListener('pointerup', release);
		button.removeEventListener('pointercancel', release);
		button.removeEventListener('click', click);
		button.removeEventListener('click', tap);
		root.removeEventListener('pointerdown', hurry);
	};
};

export default laReta;
