import { expect, test } from 'vitest';
import { createGarden } from '@/building/garden.ts';
import { lap, LAP, RATE, wake, WAKE, wind } from '@/building/wind.ts';
import { seeded } from '@/lib/random.ts';

/** A branch, a twig, and a lantern, which turns the other way. */
const pieces = [
	[1.6, 0.004],
	[13, 0.014],
	[-11, 0.009]
] as const;
const places = [-600, 0, 460];

test('the wind does the same again after a lap', () => {
	for (const x of places)
		for (let time = 0; time < LAP; time += 0.7)
			expect(wind(x, time + LAP)).toBeCloseTo(wind(x, time), 9);
});

test('nobody sees where a lap of a piece ends', () => {
	for (const [reach, spring] of pieces)
		for (const x of places) {
			const round = lap(reach, spring, x);
			expect(round).toHaveLength(LAP * RATE + 1);
			expect(round.at(-1)).toBeCloseTo(round[0]!, 3);
		}
});

test('a piece leaves its rest at any time, and ends where the lap has it', () => {
	for (const [reach, spring] of pieces)
		for (const from of [0, 17, 58, 200]) {
			const first = wake(reach, spring, 460, from);
			expect(first[0]).toBe(0);
			const then = ((from + WAKE) % LAP) * RATE;
			expect(first.at(-1)).toBeCloseTo(lap(reach, spring, 460)[then]!, 3);
		}
});

test('a piece may take its time to wake, and no part of it is lost', () => {
	for (let i = 0; i < 60; i++)
		expect(wake(13, 0.014, 0, 0, WAKE + i / RATE)).toHaveLength(WAKE * RATE + i + 1);
});

test('a lantern swings to the side where the sunflower below it leans, at the same time', () => {
	const model = createGarden(seeded(7));
	model.resize(1440);
	for (const x of [-460, 460]) {
		const near = model.flowers.reduce((best, one) =>
			Math.abs(one.x - x) < Math.abs(best.x - x) ? one : best
		);
		// Its lower end goes to the right when it turns to the left.
		const swing = lap(-11, 0.009, x).map((angle) => -angle);
		const lean: number[] = [];
		for (let i = -WAKE * RATE; i <= LAP * RATE; i++) {
			for (let frame = 1; frame <= 60 / RATE; frame++)
				model.step(1, (i - 1 + (frame * RATE) / 60) / RATE);
			if (i >= 0) lean.push(near.lean);
		}
		const both = swing.filter((value, i) => Math.sign(value) === Math.sign(lean[i]!));
		expect(both.length / swing.length).toBeGreaterThan(0.85);
	}
});
