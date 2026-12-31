import { describe, expect, it } from 'vitest';
import { celebrations } from '../../src/rooms/arcade/celebration.ts';

/** A coin that always falls the same way for the same number. */
const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('the rare celebration', () => {
	it('comes sooner or later, to one in four within five goals and two in three within ten', () => {
		const random = dice(7);
		const first = Array.from({ length: 4000 }, () => {
			const celebrate = celebrations(random);
			let goals = 1;
			while (!celebrate()) goals += 1;
			return goals;
		});
		const within = (goals: number) => first.filter((goal) => goal <= goals).length / first.length;
		expect(within(1)).toBeLessThan(0.04);
		expect(within(5)).toBeCloseTo(0.27, 1);
		expect(within(10)).toBeCloseTo(0.69, 1);
		expect(Math.max(...first)).toBeLessThanOrEqual(50);
	});

	it('rests for ten goals after each one, however lucky the shots are', () => {
		const celebrate = celebrations(() => 0);
		const heard = Array.from({ length: 23 }, celebrate);
		expect(heard.flatMap((yes, i) => (yes ? [i + 1] : []))).toEqual([1, 12, 23]);
	});
});
