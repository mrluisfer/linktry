import { expect, test } from 'vitest';
import { between } from '@/motion/film.ts';

const notes = [
	{ x: 0, lean: 1 },
	{ x: 10, lean: 1 },
	{ x: 30, lean: -1 }
];

test('between two notes, a number is on its way from one to the other', () => {
	expect(between(notes, 1)).toEqual({ x: 10, lean: 1 });
	expect(between(notes, 1.5)).toEqual({ x: 20, lean: 0 });
});

test('at the end of the notes, and a little after, it stays in the last one', () => {
	expect(between(notes, 2)).toEqual({ x: 30, lean: -1 });
	expect(between(notes, 2.4)).toEqual({ x: 30, lean: -1 });
});
