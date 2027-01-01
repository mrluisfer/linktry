import { expect, test } from 'vitest';
import { barLength, scrollFor } from '@/building/scroll-bar.ts';

const WINDOW = { view: 900, page: 5400, rail: 894 };

test('the bar takes as much of its rail as the window shows of the page', () => {
	expect(barLength(WINDOW)).toBeCloseTo(894 / 6);
	expect(barLength({ ...WINDOW, page: 1800 })).toBeCloseTo(894 / 2);
});

test('it is never too short for a hand, nor longer than its rail', () => {
	expect(barLength({ ...WINDOW, page: 900_000 })).toBe(48);
	expect(barLength({ ...WINDOW, page: 900 })).toBe(894);
	expect(barLength({ view: 30, page: 900, rail: 24 })).toBe(24);
});

test('from one end of the rail to the other goes the whole page, and no further', () => {
	const free = WINDOW.rail - barLength(WINDOW);
	expect(scrollFor(0, WINDOW)).toBe(0);
	expect(scrollFor(free / 2, WINDOW)).toBeCloseTo(2250);
	expect(scrollFor(free, WINDOW)).toBe(4500);
	expect(scrollFor(-50, WINDOW)).toBe(0);
	expect(scrollFor(free + 50, WINDOW)).toBe(4500);
});

test('a page that fits goes nowhere', () => {
	expect(scrollFor(10, { view: 900, page: 900, rail: 894 })).toBe(0);
});
