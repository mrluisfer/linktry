import { buzz } from '@/lib/haptics.ts';
import { between, film, type Film, type Reel } from '@/motion/film.ts';
import type { Scene } from '@/motion/scene.ts';
import {
	CARRY_LIMIT,
	GOAL,
	LONG_WAIT,
	MAX_SPEED,
	MAX_SPIN,
	besides,
	catches,
	guard,
	inGloves,
	isComing,
	isLoose,
	kick,
	patrol,
	resolve,
	step,
	stroll,
	throwTo,
	type Ball,
	type Field,
	type Outcome,
	type Spot
} from './ball-physics.ts';
import { openStadium } from './stadium.ts';

const TAP = 5;
/** A finger that stops for this long, in milliseconds, puts the ball down instead of throwing it. */
const STILL = 90;
/** Seconds into the party when it ends: the word leaves, and then the ball is back. */
const LAST_CALL = 1.45;
const BALL_BACK = 1.75;
/** Frames that he looks at a ball that nobody plays before he goes, and that he takes to pick it up. */
const NOTICE = 26;
const PICK_UP = 12;
const WIND_UP = 16;
/** While nobody plays, his next seconds are written down at once: this many, and so many times in each. */
const WATCH = 10;
const RATE = 30;
type Mood = 'ready' | 'happy' | 'sad';

const laReta: Scene = (root, { gsap, reduced, onFrame, onActive }) => {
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
	const stadium = openStadium(root);
	const force = ({ vx, vy }: Ball) => Math.min(1, Math.hypot(vx, vy) / MAX_SPEED);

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
	/** What the keeper does with the ball: he goes for a loose one, and from `held` on it is in his gloves. */
	let chore: { stage: 'notice' | 'go' | 'held' | 'throw'; time: number; from: Spot } | null = null;
	let hand: { x: number; y: number; at: number; moved: number } | null = null;
	let celebration: gsap.core.Timeline | null = null;

	/* ---------- the keeper ---------- */

	/** `x` is how far he is from his line, and `recoil` what a save pushes him. */
	const him = { x: 0, y: 0, lean: 0, reach: 0, stride: 0, recoil: 0 };

	const setMood = (mood: Mood, seconds = 1.5) => {
		keeper.dataset.mood = mood;
		gsap.killTweensOf(setMood);
		if (mood !== 'ready') gsap.delayedCall(seconds, setMood, ['ready']);
	};

	// Around where each part of him turns, in the units of the drawing. They are written by hand, and not by GSAP,
	// because it measures the drawing each time and he is drawn on every frame.
	const turnAround = ({ style }: SVGElement, x: number, y: number) =>
		(style.transformOrigin = `${x}px ${y}px`);
	turnAround(pose, 44, 96);
	turnAround(frontArm!, 32, 46);
	turnAround(backArm!, 57, 46);
	legs.forEach((leg, i) => turnAround(leg, i === 0 ? 51 : 38, 70));
	const px = (length: number) => `${length.toFixed(2)}px`;
	const turned = (angle: number) => `rotate(${angle.toFixed(2)}deg)`;

	const parts = [keeper, pose, frontArm!, backArm!, ...legs, eyes];
	/** How each of his parts is now. */
	const posture = (): string[] => {
		const { lean, reach, stride } = him;
		const breath = Math.sin(time / 9);
		const tall = 1 + breath * 0.012 + reach * 0.05;
		const step = Math.sin(stride) * 13 - reach * 14;
		const look = {
			x: ball.x + field.size / 2 - (field.w - 80 + him.x),
			y: ball.y + field.size / 2 - (him.y - field.h * 0.06)
		};
		const far = Math.hypot(look.x, look.y) || 1;
		return [
			`translate(${px(him.x + him.recoil)}, ${px(him.y - field.h * 0.45)})`,
			`translateY(${px(-Math.abs(Math.sin(stride)) * 3)}) ${turned(lean * 9)} scaleY(${tall.toFixed(4)})`,
			turned(8 + breath * 5 + reach * 58),
			turned(6 - breath * 5 - reach * 78),
			turned(step),
			turned(-step),
			`translate(${px((look.x / far) * 2.8)}, ${px((look.y / far) * 2.4)})`
		];
	};
	const drawKeeper = () => {
		const now = posture();
		parts.forEach(({ style }, i) => (style.transform = now[i]!));
	};

	const keepGoal = (dt: number) => {
		time += dt;
		const { x } = stroll({ x: him.x, y: 0 }, { x: 0, y: 0 }, dt);
		pace({ x, y: guard(him.y, ball, field, time, dt) }, Number(isComing(ball, field)), dt);
	};
	const moveKeeper = (dt: number) => {
		if (dt <= 0) return;
		keepGoal(dt);
		drawKeeper();
	};

	/** Takes him to a spot, with the legs, the arms and the lean that go with it. */
	const pace = ({ x, y }: Spot, reach: number, dt: number) => {
		const ease = 1 - 0.8 ** dt;
		him.lean += ((him.y - y) / dt / 1.9 - him.lean) * ease;
		him.reach += (reach - him.reach) * ease;
		him.stride += Math.hypot(him.x - x, him.y - y) * 0.16;
		him.x = x;
		him.y = y;
	};

	/** With the ball at rest he waits on his own: what he will do is known, and the graphics card moves him. */
	let watch: { shown: Film; notes: (typeof him & { time: number })[] } | undefined;
	const watchOver = () => {
		const notes = [{ ...him, time }];
		const looks = [posture()];
		for (let i = 0; i < WATCH * RATE; i++) {
			for (let frame = 0; frame < 60 / RATE; frame++) keepGoal(1);
			notes.push({ ...him, time });
			looks.push(posture());
		}
		const reels = parts.map((part, i): Reel => [
			part,
			looks.map((all) => ({ transform: all[i]! }))
		]);
		const before = watch?.shown;
		watch = { shown: film(reels, { seconds: WATCH, onEnd: watchOver }), notes };
		watch.shown.play();
		before?.stop();
	};
	/** Someone plays: from here on he is moved from where he was. */
	const attend = () => {
		if (!watch) return;
		const { time: then, ...he } = between(watch.notes, watch.shown.time * RATE);
		Object.assign(him, he);
		time = then;
		drawKeeper();
		watch.shown.stop();
		watch = undefined;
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
		chore = null;
		ball = { ...home };
		draw();
		rest();
	};

	const wake = () => {
		played = true;
		chore = null;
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
		stadium.goal(goals);
		setMood('sad', BALL_BACK);
	};

	/** The post shakes the way it was hit, and the net with it. */
	const ring = (before: Ball) => {
		const below = ball.y + field.size / 2 > (field.h * (GOAL.from + GOAL.to)) / 2;
		const strength = Math.min(1, Math.hypot(before.vx, before.vy) / 12);
		const push = { x: before.vx - ball.vx, y: before.vy - ball.vy };
		const far = Math.hypot(push.x, push.y) || 1;
		buzz(18);
		stadium.post(force(before));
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

	const isHeld = () => chore?.stage === 'held' || chore?.stage === 'throw';

	/** The ball stops. By the goal nobody could play it, so the keeper gives it back. */
	const settle = () => {
		if (!isLoose(ball, field)) return rest();
		chore = { stage: 'notice', time: 0, from: ball };
		if (!flying) gsap.ticker.add(fly);
		flying = true;
	};

	/**
	 * He walks to the side of his goal, picks the ball up, goes back to his line and throws it to the
	 * middle. He never kicks it from where it is: from there, a bounce could be an own goal.
	 */
	const giveBack = (dt: number) => {
		if (!chore || dt <= 0) return;
		time += dt;
		chore.time += dt;
		const next = (stage: 'go' | 'held' | 'throw') => {
			chore = { stage, time: 0, from: ball };
		};
		const { stage, from } = chore;
		const walk = (to: Spot, reach: number) => {
			pace(to, reach, dt);
			drawKeeper();
		};
		if (stage === 'notice') {
			walk(him, 0);
			if (chore.time > NOTICE) next('go');
			return;
		}
		if (stage === 'go') {
			const there = besides(ball, field);
			walk(stroll(him, there, dt), 0.35);
			if (him.x !== there.x || him.y !== there.y) return;
			buzz(8);
			stadium.pickUp();
			next('held');
			return;
		}

		const line = { x: -8, y: clamp(field.h * 0.34, field.h * 0.56, him.y) };
		const up = stage === 'throw' ? 1 : Math.min(1, chore.time / PICK_UP);
		if (stage === 'throw') walk(him, 1);
		else walk(up < 1 ? him : stroll(him, line, dt), 0.6);
		const gloves = inGloves(him, field);
		// He leans back before he lets go.
		const back = stage === 'throw' ? Math.sin((chore.time / WIND_UP) * Math.PI) * 9 : 0;
		const x = from.x + (gloves.x - from.x) * up + back;
		turn += (x - ball.x) * 2;
		ball = { ...ball, x, y: from.y + (gloves.y - from.y) * up };
		if (stage === 'throw') ball.y = gloves.y;
		draw();
		if (stage === 'held' && up === 1 && him.x === line.x && him.y === line.y) next('throw');
		if (stage !== 'throw' || chore.time < WIND_UP) return;
		const spot = { x: home.x, y: home.y + random(-0.12, 0.12) * field.h };
		ball = throwTo(gloves, spot);
		chore = null;
		buzz(12);
		stadium.giveBack(force(ball));
		squash(true);
		setMood('happy', 0.9);
	};

	const fly = (_time: number, delta: number) => {
		const dt = Math.min(delta / (1000 / 60), 3);
		if (chore) return giveBack(dt);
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
			stadium.save();
			setMood('happy');
			gsap.fromTo(
				him,
				{ recoil: 9 },
				{ recoil: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)', overwrite: true }
			);
			if (catches(ball, him.y, field)) {
				squash(true);
				ball = { ...ball, vx: 0, vy: 0, spin: 0 };
				chore = { stage: 'held', time: 0, from: ball };
				return;
			}
		}
		const hitSide = Math.sign(ball.vx) !== Math.sign(before.vx) && Math.abs(before.vx) > 3;
		const hitEdge = Math.sign(ball.vy) !== Math.sign(before.vy) && Math.abs(before.vy) > 3;
		if (hitSide || hitEdge) {
			squash(hitSide);
			if (next.outcome === 'play') stadium.bounce(force(before));
		}
		if (ball.vx === 0 && ball.vy === 0) settle();
	};

	/** The flight ends on its own, so it also works while the building is paused. */
	const shoot = (shot: Ball) => {
		attend();
		const speed = clamp(-MAX_SPEED, MAX_SPEED);
		ball = { ...shot, vx: speed(shot.vx), vy: speed(shot.vy) };
		wake();
		stadium.kick(force(ball));
		if (!reduced) {
			if (!flying) gsap.ticker.add(fly);
			flying = true;
			return;
		}
		// He waits somewhere else for each shot: standing still, he would stop every tap on a phone.
		time = random(0, LONG_WAIT);
		him.y = patrol(time, ball, field);
		const outcome = resolve(ball, him.y, field);
		if (outcome === 'goal') score();
		else setMood('happy');
		if (outcome === 'save') stadium.save();
		say(outcome);
		goHome();
		drawKeeper();
	};

	/* ---------- the visitor ---------- */

	const grab = (event: PointerEvent) => {
		// In the net it belongs to nobody, and in his gloves, to the keeper.
		if (netted || isHeld()) return;
		button.setPointerCapture(event.pointerId);
		attend();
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
			settle();
		}
	};
	const tap = () => {
		// In his gloves, a touch only asks him to hurry.
		if (isHeld()) {
			chore = { stage: 'throw', time: WIND_UP, from: ball };
			return;
		}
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
		attend();
		him.y = clamp(field.h * GOAL.from, field.h * GOAL.to, patrol(time, home, field));
		goHome();
		drawKeeper();
	};

	measure();
	onFrame((dt) => {
		if (flying || watch) return;
		if (hand || netted || him.recoil !== 0) moveKeeper(dt);
		else watchOver();
	});
	onActive((active) => {
		stadium.setOpen(active);
		watch?.shown[active ? 'play' : 'pause']();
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
		stadium.close();
		celebration?.progress(1);
		gsap.ticker.remove(fly);
		gsap.killTweensOf([setMood, hush, him]);
		resized.disconnect();
		delete button.dataset.rest;
		keeper.dataset.mood = 'ready';
		watch?.shown.stop();
		for (const { style } of parts) {
			style.transform = '';
			style.transformOrigin = '';
		}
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
