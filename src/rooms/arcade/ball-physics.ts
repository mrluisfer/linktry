/**
 * Position of the top left corner, in pixels, and speed in pixels per frame of 1/60 s. `spin` is how
 * much its path turns on each frame, in radians.
 */
export type Ball = { x: number; y: number; vx: number; vy: number; spin: number };
/** `size` is the diameter of the ball. The goal is on the right edge. */
export type Field = { w: number; h: number; size: number };
export type Outcome = 'play' | 'save' | 'post' | 'goal';
type Turn = { ball: Ball; outcome: Outcome };

export const MAX_SPEED = 26;
export const MAX_SPIN = 0.022;
/** The middle of each post, as a share of the height. */
export const GOAL = { from: 0.19, to: 0.71 };
/** Posts are round: `x` is how far their middle is from the right edge. */
export const POST = { x: 44, radius: 9 };
/** The ball cannot be carried past here, a share of the width: from there on, it has to fly. */
export const CARRY_LIMIT = 0.6;
/** In this many frames the keeper has waited everywhere he can wait. */
export const LONG_WAIT = 4000;

const FRICTION = 0.985;
/** The grass also takes a little on every frame, so the ball stops instead of creeping. */
const GRASS = 0.025;
const SPIN_LEFT = 0.97;
/** Longest stretch between two looks at what the ball touches, in frames. */
const GLANCE = 0.25;
/** Shares of the height, like his drawing: where he waits and how far from his middle he stops a ball. */
const KEEPER = {
	line: 100,
	back: 62,
	middle: 0.45,
	/** How much of what the ball goes up or down he goes with it. */
	watch: 0.25,
	reach: 0.105,
	/** This close to his middle he catches it. Farther, he can only send it back. */
	hands: 0.045,
	speed: 1.6,
	sight: 70
};
const BOUNCE = { wall: 0.8, post: 0.7, net: 0.2, keeper: 0.6 };

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value));

/** One turn, short enough for the ball never to skip over the keeper or sink into a post. */
function advance(from: Ball, keeperY: number, { w, h, size }: Field, dt: number): Turn {
	const speed = Math.hypot(from.vx, from.vy);
	const kept = FRICTION ** dt * Math.max(0, 1 - (GRASS * dt) / (speed || 1));
	const bend = { x: Math.cos(from.spin * dt) * kept, y: Math.sin(from.spin * dt) * kept };
	let vx = from.vx * bend.x - from.vy * bend.y;
	let vy = from.vx * bend.y + from.vy * bend.x;
	let spin = from.spin * SPIN_LEFT ** dt;
	let x = from.x + from.vx * dt;
	let y = from.y + from.vy * dt;
	let outcome: Outcome = 'play';

	if (y < 0 || y > h - size) {
		vy = (y < 0 ? 1 : -1) * Math.abs(vy) * BOUNCE.wall;
		y = clamp(0, h - size, y);
		spin = 0;
	}
	if (x < 0) {
		vx = Math.abs(vx) * BOUNCE.wall;
		x = 0;
		spin = 0;
	}

	// Each post, with the side of the net behind it. A ball that grazes the inside still goes in.
	const line = w - POST.x;
	const touch = size / 2 + POST.radius;
	for (const post of [h * GOAL.from, h * GOAL.to]) {
		const away = { x: Math.min(0, x + size / 2 - line), y: y + size / 2 - post };
		const distance = Math.hypot(away.x, away.y) || 1;
		if (distance >= touch) continue;
		const side = { x: away.x / distance, y: away.y / distance };
		x += side.x * (touch - distance);
		y += side.y * (touch - distance);
		const into = vx * side.x + vy * side.y;
		if (into >= 0) continue;
		const bounce = 1 + (away.x < 0 ? BOUNCE.post : BOUNCE.net);
		vx -= bounce * into * side.x;
		vy -= bounce * into * side.y;
		spin = 0;
		if (away.x < 0) outcome = 'post';
	}

	const middle = { x: x + size / 2, y: y + size / 2 };
	const atKeeper = x + size > w - KEEPER.line && middle.x < w - KEEPER.back;
	if (vx > 0 && atKeeper && Math.abs(middle.y - keeperY) < KEEPER.reach * h) {
		outcome = 'save';
		vx *= -BOUNCE.keeper;
		vy += (middle.y - keeperY) * 0.12;
		spin = 0;
	} else if (middle.x >= line && middle.y > h * GOAL.from && middle.y < h * GOAL.to) {
		outcome = 'goal';
	} else if (x > w - size) {
		vx = -Math.abs(vx) * BOUNCE.wall;
		spin = 0;
	}
	x = clamp(0, w - size, x);
	y = clamp(0, h - size, y);
	if (vx === 0 && vy === 0) spin = 0;
	return { ball: { x, y, vx, vy, spin }, outcome };
}

/** Moves the ball `dt` frames. Stops early when something answers: the keeper, a post or the net. */
export function step(ball: Ball, keeperY: number, field: Field, dt: number): Turn {
	let turn: Turn = { ball, outcome: 'play' };
	for (let left = dt; left > 0 && turn.outcome === 'play'; left -= GLANCE) {
		turn = advance(turn.ball, keeperY, field, Math.min(left, GLANCE));
	}
	return turn;
}

/** How the shot ends if the keeper stays where he is. For visitors who asked for less motion. */
export function resolve(ball: Ball, keeperY: number, field: Field): Outcome {
	let turn: Turn = { ball, outcome: 'play' };
	let end: Outcome = 'play';
	while (turn.ball.vx !== 0 || turn.ball.vy !== 0) {
		turn = step(turn.ball, keeperY, field, 1);
		if (turn.outcome === 'save' || turn.outcome === 'goal') return turn.outcome;
		if (turn.outcome === 'post') end = 'post';
	}
	return end;
}

/**
 * A tap: straight at the goal from wherever the ball is, posts included. `luck` goes from one post to
 * the other and `curl` from one side to the other, both from 0 to 1.
 */
export function kick(ball: Ball, { w, h, size }: Field, luck: number, curl: number): Ball {
	const inside = 14;
	const target = h * GOAL.from + inside + (h * (GOAL.to - GOAL.from) - inside * 2) * luck;
	const vx = 17;
	const far = Math.max(size, w - POST.x - size / 2 - ball.x);
	const vy = (vx * (target - size / 2 - ball.y)) / far;
	return { ...ball, vx, vy: clamp(-MAX_SPEED, MAX_SPEED, vy), spin: (curl - 0.5) * 0.01 };
}

/**
 * Where the keeper waits for a shot: he follows the ball, but only part of the way, and never stands
 * still. The three waves never line up again, so there is no rhythm to learn.
 */
export function patrol(time: number, ball: Spot, { h, size }: Field): number {
	const restless =
		Math.sin(time / 41) * 0.16 + Math.sin(time / 23.3 + 2) * 0.07 + Math.sin(time / 67.9 + 4) * 0.1;
	const watching = ((ball.y + size / 2) / h - KEEPER.middle) * KEEPER.watch;
	return h * clamp(GOAL.from + 0.06, GOAL.to - 0.06, KEEPER.middle + restless + watching);
}

/** A ball that comes straight at him stays in his gloves. */
export function catches(ball: Spot, keeperY: number, { h, size }: Field): boolean {
	return Math.abs(ball.y + size / 2 - keeperY) < KEEPER.hands * h;
}

/** True from the moment the keeper sees that the ball is coming for him. */
export function isComing({ x, vx }: Ball, { w, size }: Field): boolean {
	const left = w - KEEPER.line - size - x;
	return vx > 2 && left > 0 && left < KEEPER.sight;
}

/** Where he stands, from the right edge, and where he holds the ball: the middle of one from the other. */
const STANDS = 80;
const GLOVES = { x: -38, y: 6 };
/** How fast he walks when he goes for a ball that nobody plays. */
const STROLL = 2.8;

export type Spot = { x: number; y: number };

/** Still, and too close to the goal for the visitor to reach it. */
export function isLoose({ x, vx, vy }: Ball, { w }: Field): boolean {
	return vx === 0 && vy === 0 && x > w * CARRY_LIMIT;
}

/** Where the keeper has to be to take the ball: on the side of his goal, with the ball ahead. */
export function besides(ball: Ball, { w, h, size }: Field): Spot {
	return {
		x: Math.min(34, ball.x + size / 2 - GLOVES.x - (w - STANDS)),
		y: clamp(h * 0.1, h * 0.9, ball.y + size / 2 - GLOVES.y)
	};
}

/** One turn of a walk in a straight line. It gets to the spot and stays there. */
export function stroll(from: Spot, to: Spot, dt: number): Spot {
	const far = Math.hypot(to.x - from.x, to.y - from.y);
	const share = far <= STROLL * dt ? 1 : (STROLL * dt) / far;
	return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
}

/** The ball in his gloves. While he holds it nothing can touch it, so it cannot end in his own goal. */
export function inGloves(keeper: Spot, { w, h, size }: Field): Spot {
	return {
		x: w - STANDS + keeper.x + GLOVES.x - size / 2,
		y: clamp(0, h - size, keeper.y + GLOVES.y - size / 2)
	};
}

/** He throws it so that it stops at a spot, always away from his goal. */
export function throwTo(from: Spot, to: Spot): Ball {
	const away = { x: Math.min(-1, to.x - from.x), y: to.y - from.y };
	const far = Math.hypot(away.x, away.y);
	// The grass takes a share of the speed and a little more. Each round gets closer to what is needed.
	const loss = -Math.log(FRICTION);
	let speed = 0;
	for (let i = 0; i < 40; i++) {
		speed = far * loss + (GRASS * Math.log(1 + (loss * speed) / GRASS)) / loss;
	}
	speed = Math.min(MAX_SPEED, speed);
	return { ...from, vx: (away.x / far) * speed, vy: (away.y / far) * speed, spin: 0 };
}

/** One turn of the keeper: he runs to where the ball will cross his line, but only so fast. */
export function guard(keeperY: number, ball: Ball, field: Field, time: number, dt: number): number {
	const { w, h, size } = field;
	let target = patrol(time, ball, field);
	if (isComing(ball, field)) {
		const frames = (w - KEEPER.line - size - ball.x) / ball.vx;
		target = clamp(h * GOAL.from, h * GOAL.to, ball.y + size / 2 + ball.vy * frames);
	}
	const most = KEEPER.speed * dt;
	return keeperY + clamp(-most, most, target - keeperY);
}
