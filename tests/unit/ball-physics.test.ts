import {
	CARRY_LIMIT,
	GOAL,
	LONG_WAIT,
	POST,
	besides,
	catches,
	guard,
	inGloves,
	isLoose,
	kick,
	patrol,
	resolve,
	step,
	stroll,
	throwTo,
	type Ball,
	type Field
} from '@/rooms/arcade/ball-physics.ts';

const field: Field = { w: 800, h: 480, size: 58 };
const shot: Ball = { x: 240, y: 190, vx: 17, vy: 0, spin: 0 };
const FAR = -1000;

function run(ball: Ball, dt: number, times: number) {
	for (let i = 0; i < times; i++) ball = step(ball, FAR, field, dt).ball;
	return ball;
}

function play(ball: Ball, keeperY: number) {
	for (let i = 0; i < 600; i++) {
		const next = step(ball, keeperY, field, 1);
		if (next.outcome === 'save' || next.outcome === 'goal') return next.outcome;
		ball = next.ball;
	}
	return 'play';
}

test('scores when the keeper is away and is saved when he is there', () => {
	expect(play(shot, 330)).toBe('goal');
	expect(play(shot, 219)).toBe('save');
});

test('a saved ball comes back', () => {
	let ball = shot;
	for (let i = 0; i < 600; i++) {
		const next = step(ball, 219, field, 1);
		ball = next.ball;
		if (next.outcome === 'save') break;
	}
	expect(ball.vx).toBeLessThan(0);
});

test('travels the same distance at 60 and 120 Hz', () => {
	expect(Math.abs(run(shot, 1, 20).x - run(shot, 0.5, 40).x)).toBeLessThan(3);
});

test('a long frame does not carry the ball through the goal', () => {
	const near: Ball = { x: 640, y: 190, vx: 26, vy: 0, spin: 0 };
	expect(step({ ...near, x: 690 }, FAR, field, 3).outcome).toBe('goal');
	expect(step(near, 219, field, 3).outcome).toBe('save');
});

test('bounces off the wall beside the goal', () => {
	const high: Ball = { x: 700, y: 10, vx: 26, vy: 0, spin: 0 };
	expect(play(high, FAR)).toBe('play');
	expect(run(high, 1, 10).vx).toBeLessThan(0);
});

test('never leaves the field, even at full speed with long frames', () => {
	let ball: Ball = { x: 700, y: 10, vx: 26, vy: -26, spin: 0.022 };
	for (let i = 0; i < 300; i++) {
		ball = step(ball, 219, field, 3).ball;
		expect(ball.x).toBeGreaterThanOrEqual(0);
		expect(ball.x + 58).toBeLessThanOrEqual(800);
		expect(ball.y).toBeGreaterThanOrEqual(0);
		expect(ball.y + 58).toBeLessThanOrEqual(480);
	}
});

test('comes to rest instead of creeping forever', () => {
	expect(run(shot, 1, 1200)).toMatchObject({ vx: 0, vy: 0 });
});

test('spin bends the path, and the shot goes straight without it', () => {
	expect(run(shot, 1, 25).y).toBe(shot.y);
	expect(run({ ...shot, spin: 0.02 }, 1, 25).y).toBeGreaterThan(shot.y + 30);
	expect(run({ ...shot, spin: -0.02 }, 1, 25).y).toBeLessThan(shot.y - 30);
});

/** Shoots straight, with the middle of the ball `inside` pixels from the middle of a post. */
function atPost(post: 'from' | 'to', inside: number) {
	const middle = field.h * GOAL[post] + (post === 'from' ? inside : -inside);
	let ball: Ball = { ...shot, x: 600, y: middle - field.size / 2, vx: 20 };
	const seen = new Set<string>();
	for (let i = 0; i < 90 && !seen.has('goal'); i++) {
		const next = step(ball, FAR, field, 1);
		ball = next.ball;
		if (next.outcome !== 'play') seen.add(next.outcome);
	}
	return { seen: [...seen], ball };
}

describe.each(['from', 'to'] as const)('the post at "%s"', (post) => {
	test('sends back a ball that hits it in the middle', () => {
		const { seen, ball } = atPost(post, 0);
		expect(seen).toEqual(['post']);
		expect(ball.vx).toBeLessThan(0);
	});

	test('lets in a ball that grazes it from the inside', () => {
		expect(atPost(post, 31).seen).toEqual(['post', 'goal']);
	});

	test('keeps out a ball that grazes it from the outside', () => {
		expect(atPost(post, -31).seen).toEqual(['post']);
	});

	test('is not there for a ball that passes clean', () => {
		expect(atPost(post, field.size / 2 + POST.radius + 1).seen).toEqual(['goal']);
	});
});

test('the ball never overlaps a post', () => {
	for (let y = 0; y <= field.h - field.size; y += 7) {
		let ball: Ball = { ...shot, x: 560, y, vx: 26 };
		for (let i = 0; i < 80; i++) {
			const next = step(ball, FAR, field, 3);
			ball = next.ball;
			if (next.outcome === 'goal') break;
			for (const post of [GOAL.from, GOAL.to]) {
				const x = ball.x + field.size / 2 - (field.w - POST.x);
				const distance = Math.hypot(x, ball.y + field.size / 2 - field.h * post);
				expect(distance).toBeGreaterThan(field.size / 2 + POST.radius - 1);
			}
		}
	}
});

test('a tap aims at the goal from any corner', () => {
	for (const x of [0, 240, 480]) {
		for (const y of [0, 190, field.h - field.size]) {
			const ball = kick({ x, y, vx: 0, vy: 0, spin: 0 }, field, 0.5, 0.5);
			expect(play(ball, FAR)).toBe('goal');
		}
	}
});

test('the keeper runs only so fast, and stays in his goal', () => {
	const low: Ball = { ...shot, x: 600, y: 400, vy: 6 };
	expect(guard(200, low, field, 0, 1) - 200).toBeCloseTo(1.6);
	let y = 200;
	for (let i = 0; i < 200; i++) y = guard(y, low, field, 0, 1);
	expect(y).toBeLessThanOrEqual(field.h * GOAL.to);
});

test.each([
	['a desktop', { w: 807, h: 480, size: 58 }],
	['a phone', { w: 366, h: 400, size: 58 }]
])('on %s taps alone score now and then, never always', (_name, field) => {
	let goals = 0;
	let shots = 0;
	for (let lap = 0; lap < 40; lap++) {
		for (let luck = 0; luck <= 20; luck++) {
			let time = (lap / 40) * LONG_WAIT;
			let ball = { x: field.w * 0.3, y: field.h * 0.34, vx: 0, vy: 0, spin: 0 };
			let keeper = patrol(time, ball, field);
			ball = kick(ball, field, luck / 20, 0.5);
			shots += 1;
			for (let frame = 0; frame < 600; frame++) {
				keeper = guard(keeper, ball, field, ++time, 1);
				const next = step(ball, keeper, field, 1);
				ball = next.ball;
				if (next.outcome === 'goal') goals += 1;
				if (next.outcome === 'goal' || next.outcome === 'save') break;
			}
		}
	}
	expect(goals / shots).toBeGreaterThan(0.2);
	expect(goals / shots).toBeLessThan(0.6);
});

test('a ball is loose only when it stops where nobody can take it', () => {
	const still: Ball = { x: 700, y: 190, vx: 0, vy: 0, spin: 0 };
	expect(isLoose(still, field)).toBe(true);
	expect(isLoose({ ...still, vx: 0.1 }, field)).toBe(false);
	expect(isLoose({ ...still, x: field.w * CARRY_LIMIT }, field)).toBe(false);
});

test.each([
	['a desktop', { w: 807, h: 480, size: 58 }],
	['a phone', { w: 366, h: 400, size: 58 }]
])('on %s the keeper gives a loose ball back, and never scores in his own goal', (_name, field) => {
	const home = { x: field.w * 0.3, y: field.h * 0.34 };
	const seen = new Set<string>();
	let farthest = 0;
	for (let x = Math.ceil(field.w * CARRY_LIMIT) + 1; x <= field.w - field.size; x += 12) {
		for (let y = 0; y <= field.h - field.size; y += 18) {
			const there = besides({ x, y, vx: 0, vy: 0, spin: 0 }, field);
			let keeper = { x: 0, y: field.h * 0.45 };
			for (let frame = 0; frame < 300; frame++) keeper = stroll(keeper, there, 1);
			expect(keeper).toEqual(there);

			// Wherever he throws it from, it leaves his goal behind and stops within reach.
			let ball = throwTo(inGloves(keeper, field), home);
			expect(ball.vx).toBeLessThan(0);
			while (ball.vx !== 0 || ball.vy !== 0) {
				const next = step(ball, keeper.y, field, 1);
				seen.add(next.outcome);
				ball = next.ball;
			}
			expect(isLoose(ball, field)).toBe(false);
			farthest = Math.max(farthest, Math.abs(ball.x - home.x));
		}
	}
	expect(seen).not.toContain('goal');
	expect(farthest).toBeLessThan(field.w * 0.1);
});

test('he catches what comes straight at him, and only sends back the rest', () => {
	const middle = (offset: number) => ({ x: 650, y: 216 + offset - field.size / 2 });
	expect(catches(middle(0), 216, field)).toBe(true);
	expect(catches(middle(12), 216, field)).toBe(true);
	expect(catches(middle(40), 216, field)).toBe(false);
});

test('he waits without a rhythm, and goes part of the way with the ball', () => {
	const at = (y: number) => ({ x: 240, y });
	const waits = Array.from({ length: LONG_WAIT }, (_, time) => patrol(time, at(163), field));
	// No lap of up to twenty seconds brings him back to the same walk.
	for (let lap = 60; lap <= 1200; lap += 10) {
		const off = waits.slice(lap).reduce((all, y, i) => all + Math.abs(y - waits[i]!), 0);
		expect(off / (LONG_WAIT - lap)).toBeGreaterThan(field.h * 0.01);
	}
	expect(Math.min(...waits)).toBeGreaterThan(field.h * GOAL.from);
	expect(Math.max(...waits)).toBeLessThan(field.h * GOAL.to);
	const mean = (y: number) =>
		waits.reduce((all, _, time) => all + patrol(time, at(y), field), 0) / LONG_WAIT;
	expect(mean(field.h - field.size)).toBeGreaterThan(mean(0) + field.h * 0.05);
});

test('without motion, the shot is decided at once', () => {
	expect(resolve(shot, 330, field)).toBe('goal');
	expect(resolve(shot, 219, field)).toBe('save');
	expect(resolve({ ...shot, vx: -4 }, 330, field)).toBe('play');
});
