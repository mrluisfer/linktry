/** Position of the top left corner, in pixels, and speed in pixels per frame of 1/60 s. */
export type Ball = { x: number; y: number; vx: number; vy: number };
/** `size` is the diameter of the ball. The goal is on the right edge. */
export type Field = { w: number; h: number; size: number };
export type Outcome = 'play' | 'save' | 'goal';
type Turn = { ball: Ball; outcome: Outcome };

export const MAX_SPEED = 26;
/** Top and bottom posts, as a share of the height. */
export const GOAL = { from: 0.24, to: 0.66 };

const FRICTION = 0.985;
const AT_REST = 0.05;
const GOAL_LINE = 62;
const KEEPER = { line: 88, reach: 50 };
const BOUNCE = { wall: 0.8, post: 0.7, keeper: 0.85 };

/** One turn of up to one frame: short enough for the ball never to skip over the keeper. */
function advance(from: Ball, keeperY: number, { w, h, size }: Field, dt: number): Turn {
	const friction = FRICTION ** dt;
	let vx = from.vx * friction;
	let vy = from.vy * friction;
	let x = from.x + from.vx * dt;
	let y = from.y + from.vy * dt;
	let outcome: Outcome = 'play';

	if (y < 0 || y > h - size) {
		vy *= -BOUNCE.wall;
		y = Math.max(0, Math.min(h - size, y));
	}
	if (x < 0) {
		vx = Math.abs(vx) * BOUNCE.wall;
		x = 0;
	}

	const middle = y + size / 2;
	const atKeeper = x + size > w - KEEPER.line && x + size / 2 < w - GOAL_LINE;
	if (vx > 0 && atKeeper && Math.abs(middle - keeperY) < KEEPER.reach) {
		outcome = 'save';
		vx *= -BOUNCE.keeper;
		vy += (middle - keeperY) * 0.12;
	} else if (x > w - GOAL_LINE) {
		if (middle > h * GOAL.from && middle < h * GOAL.to) outcome = 'goal';
		else vx = -Math.abs(vx) * BOUNCE.post;
		x = w - GOAL_LINE;
	}
	if (Math.hypot(vx, vy) < AT_REST) vx = vy = 0;
	return { ball: { x, y, vx, vy }, outcome };
}

/** Moves the ball `dt` frames. Stops early when the keeper or the net answer. */
export function step(ball: Ball, keeperY: number, field: Field, dt: number): Turn {
	let turn: Turn = { ball, outcome: 'play' };
	for (let left = dt; left > 0 && turn.outcome === 'play'; left -= 1) {
		turn = advance(turn.ball, keeperY, field, Math.min(left, 1));
	}
	return turn;
}

/** How the shot ends if the keeper stays where he is. For visitors who asked for less motion. */
export function resolve(ball: Ball, keeperY: number, field: Field): Outcome {
	let turn: Turn = { ball, outcome: 'play' };
	while (turn.outcome === 'play' && (turn.ball.vx !== 0 || turn.ball.vy !== 0)) {
		turn = step(turn.ball, keeperY, field, 1);
	}
	return turn.outcome;
}
