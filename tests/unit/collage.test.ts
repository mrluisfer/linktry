import { describe, expect, test } from 'vitest';
import { keepIn, STAYS, type Point } from '@/rooms/live/collage.ts';

const photo = { width: 200, height: 240 };
const wall = { width: 400, height: 460 };

/** How much of the photo is inside, by area. */
const inside = ({ x, y }: Point) => {
	const across = Math.min(x + photo.width, wall.width) - Math.max(x, 0);
	const down = Math.min(y + photo.height, wall.height) - Math.max(y, 0);
	return (Math.max(0, across) * Math.max(0, down)) / (photo.width * photo.height);
};

describe('keepIn', () => {
	test('leaves a photo where it is while a quarter of it shows', () => {
		for (const at of [
			{ x: 0, y: 0 },
			{ x: 120, y: 90 },
			{ x: -140, y: 100 },
			{ x: 290, y: 330 }
		])
			expect(keepIn(at, photo, wall)).toEqual(at);
	});

	test('three quarters may go out of one side', () => {
		expect(keepIn({ x: 5000, y: 100 }, photo, wall)).toEqual({ x: 350, y: 100 });
		expect(keepIn({ x: -5000, y: 100 }, photo, wall)).toEqual({ x: -150, y: 100 });
		expect(keepIn({ x: 100, y: 5000 }, photo, wall)).toEqual({ x: 100, y: 400 });
		expect(keepIn({ x: 100, y: -5000 }, photo, wall)).toEqual({ x: 100, y: -180 });
	});

	test('half and half out of a corner', () => {
		const { x, y } = keepIn({ x: 5000, y: -5000 }, photo, wall);
		expect(x).toBeCloseTo(300);
		expect(y).toBeCloseTo(-120);
	});

	test('wherever it is taken, a quarter always stays, without jumps on the way', () => {
		for (let turn = 0; turn < Math.PI * 2; turn += 0.13) {
			let last: Point | undefined;
			for (let far = 0; far < 700; far += 5) {
				const at = { x: 100 + Math.cos(turn) * far, y: 110 + Math.sin(turn) * far };
				const now = keepIn(at, photo, wall);
				expect(inside(now)).toBeGreaterThanOrEqual(STAYS - 1e-6);
				if (last) expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(25);
				last = now;
			}
		}
	});
});
