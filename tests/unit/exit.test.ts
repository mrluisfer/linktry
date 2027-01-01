import { expect, test } from 'vitest';
import { archPath, mouth, petals, shadow } from '@/building/exit.ts';

const sizes: Record<string, Parameters<typeof mouth>[0]> = {
	wide: {
		width: 1240,
		height: 540,
		half: 350,
		top: 97,
		sign: 206,
		deep: 0.35,
		hang: 250,
		board: [362, 117]
	},
	narrow: {
		width: 780,
		height: 592,
		half: 156,
		top: 90,
		sign: 240,
		deep: 0.42,
		hang: 118,
		board: [183, 106]
	}
};

for (const [name, size] of Object.entries(sizes)) {
	const { arches, steps, posts } = mouth(size);

	test(`${name}: the stairs go from the lawn to the last arch without a gap`, () => {
		expect(steps[0]!.to).toBe(size.height);
		for (const [i, step] of steps.entries()) {
			const next = steps[i + 1];
			if (!next) continue;
			expect(next.to).toBeCloseTo(step.from);
			expect(next.near).toBeCloseTo(step.far);
			expect(next.to - next.from).toBeLessThan(step.to - step.from);
		}
		expect(steps.at(-1)!.from).toBeCloseTo(arches.at(-1)!.foot);
	});

	test(`${name}: each arch fits in the one before, below the sign, and the stairs fit in all`, () => {
		const [front, ...inner] = arches;
		let before = front!;
		for (const arch of inner) {
			expect(arch.half + arch.thick).toBeLessThan(before.half);
			expect(arch.top - arch.thick).toBeGreaterThanOrEqual(Math.max(before.top, size.sign));
			expect(arch.foot).toBeLessThan(before.foot);
			before = arch;
		}
		expect(steps.at(-1)!.far).toBeLessThan(before.half);
		for (const { x } of posts) expect(x).toBeLessThan(front!.half);
	});
}

for (const [name, size] of Object.entries(sizes)) {
	const of = mouth(size);

	test(`${name}: the light of the platform is at its end, and its shadows open as the stairs do`, () => {
		const [last, first] = [of.steps.at(-1)!, of.steps[0]!];
		expect(of.light.y).toBeLessThan(last.from);
		expect(of.light.y).toBeGreaterThan(of.arches.at(-1)!.top);
		for (const x of of.gates) {
			expect(Math.abs(x)).toBeLessThan(last.far);
			expect(of.gates.some((other) => Math.abs(other + x) < 0.01)).toBe(true);
			const [, right] = shadow(of, x, 7, last.from, first.to).match(/L(-?[\d.]+)/)!;
			expect(Number(right) / (x + 7)).toBeCloseTo(first.near / last.far, 1);
			expect(Math.abs(Number(right))).toBeLessThan(first.near);
		}
	});
}

test('an arch is the same at both sides', () => {
	const numbers = archPath({ half: 100, top: 50, foot: 300, thick: 10 }).match(/-?[\d.]+/g)!;
	expect(numbers).toContain('-100');
	expect(numbers).toContain('100');
	expect(numbers).not.toContain('NaN');
});

// With sixteen it would be the seal of the emperor.
test('the emblem is a sunflower, not the imperial chrysanthemum', () => {
	expect(petals().match(/M/g)).toHaveLength(14);
});
