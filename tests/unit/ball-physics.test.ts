import { resolve, step, type Ball, type Field } from '@/rooms/arcade/ball-physics.ts';

const field: Field = { w: 800, h: 480, size: 58 };
const shot: Ball = { x: 240, y: 190, vx: 17, vy: 0 };
const FAR = -1000;

function run(ball: Ball, dt: number, times: number) {
	for (let i = 0; i < times; i++) ball = step(ball, FAR, field, dt).ball;
	return ball;
}

function play(ball: Ball, keeperY: number) {
	for (let i = 0; i < 600; i++) {
		const next = step(ball, keeperY, field, 1);
		if (next.outcome !== 'play') return next.outcome;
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
	const near: Ball = { x: 640, y: 190, vx: 26, vy: 0 };
	expect(step({ ...near, x: 690 }, FAR, field, 3).outcome).toBe('goal');
	expect(step(near, 219, field, 3).outcome).toBe('save');
});

test('bounces off the wall beside the goal', () => {
	const high = { x: 700, y: 10, vx: 26, vy: 0 };
	expect(play(high, FAR)).toBe('play');
	expect(run(high, 1, 10).vx).toBeLessThan(0);
});

test('never leaves the field, even at full speed with long frames', () => {
	let ball: Ball = { x: 700, y: 10, vx: 26, vy: -26 };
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

test('without motion, the shot is decided at once', () => {
	expect(resolve(shot, 330, field)).toBe('goal');
	expect(resolve(shot, 219, field)).toBe('save');
	expect(resolve({ ...shot, vx: -4 }, 330, field)).toBe('play');
});
