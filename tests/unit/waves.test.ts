import { expect, test } from 'vitest';
import { CREST, LAP, lift, outline, SEA } from '@/rooms/cafe/waves.ts';

test('no crest is ever cut by the top of its layer', () => {
	for (const { swells } of SEA) {
		for (let time = 0; time < 60; time += 0.5) {
			for (let x = 0; x < 600; x += 10) expect(lift(swells, x, time)).toBeLessThan(CREST);
		}
	}
});

test('the water moves, and its crests are sharper than its troughs', () => {
	const swells = [{ height: 10, length: 200 }];
	expect(lift(swells, 0, 0)).not.toBeCloseTo(lift(swells, 0, 0.5));
	const heights = Array.from({ length: 200 }, (_, x) => lift(swells, x, 0));
	expect(Math.max(...heights)).toBeGreaterThan(-Math.min(...heights));
});

test('the outline covers the whole width and foam only takes away', () => {
	const { swells } = SEA[3]!;
	const numbers = (path: string) => path.match(/-?[\d.]+/g)!.map(Number);
	expect(Math.max(...numbers(outline(swells, 500, 1).split('V')[0]!))).toBeGreaterThanOrEqual(500);
	const start = (foam: boolean) => numbers(outline(swells, 500, 1, foam))[1]!;
	expect(start(true)).toBeGreaterThan(start(false));
});

test('a lap later the sea is the same, so nobody sees where it begins again', () => {
	for (const { swells } of SEA) {
		for (let time = 0; time < LAP; time += 1.5) {
			for (let x = 0; x < 600; x += 50) {
				expect(lift(swells, x, time + LAP)).toBeCloseTo(lift(swells, x, time), 9);
			}
		}
	}
});
