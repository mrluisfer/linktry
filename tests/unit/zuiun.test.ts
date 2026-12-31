import { expect, test } from 'vitest';
import { planTrip, RATE } from '@/building/zuiun-trip.ts';
import { BASE, CURLS, RADIUS, RIBBONS, SPIRAL, ribbon } from '@/building/zuiun.ts';

/** Every point of a path whose commands are all absolute. */
function points(path: string) {
	const numbers = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
	return Array.from({ length: numbers.length / 2 }, (_, i) => numbers.slice(i * 2, i * 2 + 2));
}
const height = (path: string) => {
	const ys = points(path).map(([, y]) => y!);
	return Math.max(...ys) - Math.min(...ys);
};

test('the spiral starts at the edge of its curl and never leaves it, so it can turn', () => {
	const far = points(SPIRAL).map(([x, y]) => Math.hypot(x!, y!));
	expect(Math.max(...far)).toBeLessThanOrEqual(RADIUS * 1.015);
	expect(far[0]).toBeGreaterThan(RADIUS * 0.95);
	expect(Math.min(...far)).toBeLessThan(RADIUS * 0.1);
});

test('no number of the drawing is broken', () => {
	for (const path of [BASE, SPIRAL, ...RIBBONS.map((shape) => ribbon(shape))])
		expect(path).not.toMatch(/NaN|Infinity|undefined/);
});

test('each ribbon goes to the back, comes out of the cloud and keeps its colors inside', () => {
	for (const shape of RIBBONS) {
		const xs = points(ribbon(shape)).map(([x]) => x!);
		expect(Math.min(...xs)).toBeLessThan(-shape.long);
		const hidden = CURLS.some(({ x, y, r }) => Math.hypot(shape.x - x, shape.y - y) < r);
		expect(hidden || points(BASE).some(([x]) => x! < shape.x)).toBe(true);
		expect(height(ribbon(shape, 0.36))).toBeLessThan(height(ribbon(shape)));
		expect(height(ribbon(shape, 0.7))).toBeLessThan(height(ribbon(shape, 0.36)));
	}
});

/** The window, where the disc is and the width of the drawing: a phone, a tablet and a desktop. */
const WINDOWS = [
	[390, 269, 152],
	[820, 566, 152],
	[1440, 860, 248],
	[2560, 1420, 248]
] as const;

test('it comes from out of the window and goes out of it, always forward', () => {
	for (const [width, middle, size] of WINDOWS) {
		const trip = planTrip(width, middle, size);
		expect(middle + trip[0]!.x + size * 0.5).toBeLessThan(0);
		// Its longest ribbon ends here.
		expect(middle + trip.at(-1)!.x - size).toBeGreaterThan(width);
		trip.slice(1).forEach(({ x }, i) => expect(x).toBeGreaterThan(trip[i]!.x));
		expect(trip.length / RATE).toBeGreaterThan(5);
		expect(trip.length / RATE).toBeLessThan(18);
	}
});

test('in front of the disc it is level, slow and all dark, and it has its colors at both ends', () => {
	for (const [width, middle, size] of WINDOWS) {
		const trip = planTrip(width, middle, size);
		const there = trip.find(({ x }) => x >= 0)!;
		expect(Math.abs(there.y)).toBeLessThan(size * 0.02);
		expect(Math.abs(there.slope)).toBeLessThan(1);
		expect(there).toMatchObject({ shade: 1, light: 1 });
		expect(there.speed).toBe(Math.min(...trip.map(({ speed }) => speed)));
		for (const { shade } of [trip[0]!, trip.at(-1)!]) expect(shade).toBe(0);
	}
});

test('nothing in the trip jumps', () => {
	for (const [width, middle, size] of WINDOWS) {
		const trip = planTrip(width, middle, size);
		trip.slice(1).forEach((moment, i) => {
			const before = trip[i]!;
			expect(Math.abs(moment.slope - before.slope)).toBeLessThan(1.2);
			expect(Math.abs(moment.speed - before.speed)).toBeLessThan(0.06);
			expect(Math.abs(moment.light - before.light)).toBeLessThan(0.12);
			expect(Math.abs(moment.shade - before.shade)).toBeLessThan(0.15);
		});
	}
});
