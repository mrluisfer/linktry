import { describe, expect, test } from 'vitest';
import { lineOf, onCard, touches, type Point } from '@/rooms/cafe/drawing.ts';

/** The box that a card takes in the window once it is turned around its center. */
const boxOf = (center: Point, width: number, height: number, tilt: number) => {
	const turn = (tilt * Math.PI) / 180;
	const [cos, sin] = [Math.cos(turn), Math.abs(Math.sin(turn))];
	const box = { width: width * cos + height * sin, height: width * sin + height * cos };
	return { ...box, left: center.x - box.width / 2, top: center.y - box.height / 2 };
};

describe('onCard', () => {
	const center = { x: 400, y: 300 };

	test('the center of the card is the center of the drawing', () => {
		const at = onCard(center, boxOf(center, 230, 142, -5), -5, 142 / 230);
		expect(at.x).toBeCloseTo(0);
		expect(at.y).toBeCloseTo(0);
	});

	test('it undoes the tilt of the card, at any size', () => {
		for (const tilt of [-5, 0, 12])
			for (const zoom of [0.5, 1, 2]) {
				const turn = (tilt * Math.PI) / 180;
				// 60 to the right and 30 down, on a card of 200: 30 and 15 hundredths.
				const [x, y] = [60 * zoom, 30 * zoom];
				const at = onCard(
					{
						x: center.x + x * Math.cos(turn) - y * Math.sin(turn),
						y: center.y + x * Math.sin(turn) + y * Math.cos(turn)
					},
					boxOf(center, 200 * zoom, 120 * zoom, tilt),
					tilt,
					0.6
				);
				expect(at.x).toBeCloseTo(30);
				expect(at.y).toBeCloseTo(15);
			}
	});
});

describe('lineOf', () => {
	test('goes from the first point to the last', () => {
		expect(lineOf([])).toBe('');
		expect(
			lineOf([
				{ x: 1, y: 2 },
				{ x: 3, y: 4 }
			])
		).toBe('M1 2L3 4');
	});

	test('rounds the corners in between', () => {
		const line = lineOf([
			{ x: 0, y: 0 },
			{ x: 10, y: 0 },
			{ x: 10, y: 10 }
		]);
		expect(line).toBe('M0 0Q10 0 10 5L10 10');
	});

	test('says no more decimals than can be seen', () => {
		expect(
			lineOf([
				{ x: 1 / 3, y: 0 },
				{ x: 2 / 3, y: -1 / 3 }
			])
		).toBe('M0.33 0L0.67 -0.33');
	});
});

describe('touches', () => {
	const line = [
		{ x: -20, y: 0 },
		{ x: 20, y: 0 }
	];

	test('finds a line between two points that are far apart', () => {
		expect(touches(line, { x: 0, y: 1 }, { x: 0, y: 1 }, 3)).toBe(true);
		expect(touches(line, { x: 0, y: 5 }, { x: 0, y: 5 }, 3)).toBe(false);
		expect(touches(line, { x: 24, y: 0 }, { x: 24, y: 0 }, 3)).toBe(false);
	});

	test('a fast pass does not jump over it', () => {
		expect(touches(line, { x: 3, y: -40 }, { x: 5, y: 40 }, 3)).toBe(true);
		expect(touches(line, { x: 30, y: -40 }, { x: 30, y: 40 }, 3)).toBe(false);
	});
});
