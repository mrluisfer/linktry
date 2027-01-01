import { expect, test } from 'vitest';
import { BONE, BONES, bend, LAP, pace } from '../../src/rooms/studio/tail.ts';

/** Where each joint of the tail falls, from the base. */
function shape(angles: number[]) {
	let [x, y, turned] = [0, 0, 0];
	return angles.map((angle) => {
		turned += (angle * Math.PI) / 180;
		x += Math.cos(turned) * BONE;
		y += Math.sin(turned) * BONE;
		return { x, y };
	});
}

const instants = Array.from({ length: 400 }, (_, i) => i * 0.1);

test('it is a curve: no joint turns sharply, not even when he is furious', () => {
	for (const temper of [0, 0.35, 0.9, 1.2]) {
		for (const phase of instants) {
			const angles = bend(phase, temper, 1.4);
			expect(angles).toHaveLength(BONES);
			for (const angle of angles.slice(1)) expect(Math.abs(angle)).toBeLessThan(35);
		}
	}
});

test('it flows: from one frame to the next, the tip never jumps', () => {
	for (const temper of [0, 1.2]) {
		const speed = pace(temper);
		for (const phase of instants) {
			const now = shape(bend(phase, temper)).at(-1)!;
			const next = shape(bend(phase + speed, temper)).at(-1)!;
			expect(Math.hypot(next.x - now.x, next.y - now.y)).toBeLessThan(4);
		}
	}
});

test('asleep, it stays above the monitor and behind him', () => {
	for (const phase of instants) {
		for (const { x, y } of shape(bend(phase))) {
			expect(y).toBeLessThan(6);
			expect(x).toBeLessThan(0);
		}
	}
});

test('asleep, a lap later he is back where he was, and not before', () => {
	const apart = (lap: number) =>
		Math.max(
			...instants.flatMap((phase) => {
				const later = bend(phase + lap);
				return bend(phase).map((angle, i) => Math.abs(angle - later[i]!));
			})
		);
	expect(apart(LAP)).toBeLessThan(1e-9);
	expect(apart(LAP / 3)).toBeGreaterThan(0.5);
});
