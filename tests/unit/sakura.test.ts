import { describe, expect, test } from 'vitest';
import {
	bunches,
	left,
	right,
	slimLeft,
	slimRight,
	type Bough,
	type Limb
} from '@/building/sakura.ts';
import { lap, RATE } from '@/building/wind.ts';

const all = (limb: Limb): Limb[] => [limb, ...limb.limbs.flatMap(all)];
const boughs: [string, () => Bough][] = Object.entries({ left, right, slimLeft, slimRight });
const limbs = boughs.flatMap(([, bough]) => all(bough().limb));

test('the branches are the same ones on every build', () => {
	for (const [, bough] of boughs) expect(bough()).toEqual(bough());
	expect(bunches()).toEqual(bunches());
});

test.each(boughs)('%s is born at the bottom of its drawing, behind the roof', (_, bough) => {
	const { limb, tall } = bough();
	expect(limb.from[1]).toBeGreaterThanOrEqual(tall);
	// Nothing else gets there: what is below the ridge is only old wood.
	for (const { front, behind } of all(limb)) {
		for (const { y } of [...front, ...behind]) expect(y).toBeLessThan(tall - 70);
	}
});

test('the wood gets thinner each time that it gives a branch', () => {
	const area = ({ box }: Limb) => box[2] * box[3];
	for (const [, bough] of boughs) {
		const { limb } = bough();
		for (const arm of limb.limbs) {
			// The thicker ones are slower.
			expect(arm.spring).toBeGreaterThan(limb.spring);
			for (const twig of arm.limbs) {
				expect(twig.spring).toBeGreaterThan(arm.spring);
				expect(area(twig)).toBeLessThan(area(arm));
			}
		}
	}
});

test('each bunch is in its piece, and no number is lost', () => {
	const designs = bunches().length;
	for (const { box, wood, behind, front } of limbs) {
		expect(Object.values(wood).join('')).not.toMatch(/NaN|undefined|Infinity/);
		const [x0, y0, width, height] = box;
		for (const { x, y, design } of [...behind, ...front]) {
			expect(x).toBeGreaterThan(x0);
			expect(x).toBeLessThan(x0 + width);
			expect(y).toBeGreaterThan(y0);
			expect(y).toBeLessThan(y0 + height);
			if (design !== 'bud') expect(design).toBeLessThan(designs);
		}
	}
});

describe('in the wind', () => {
	const winds = limbs.flatMap(({ reach, spring }) =>
		[-600, 0, 600].map((x) => ({ reach, spring, x, round: lap(reach, spring, x) }))
	);

	test('what grows up leans to the side where the wind goes', () => {
		for (const [, bough] of boughs) expect(bough().limb.reach).toBeGreaterThan(0);
	});

	test('no branch turns so much that it looks loose', () => {
		for (const { round } of winds) {
			for (const angle of round) expect(Math.abs(angle)).toBeLessThan(20);
		}
	});

	test('none is ever still', () => {
		for (const { reach, round } of winds) {
			for (let i = 0; i + 5 * RATE < round.length; i += RATE) {
				const some = round.slice(i, i + 5 * RATE);
				expect(Math.max(...some) - Math.min(...some)).toBeGreaterThan(Math.abs(reach) * 0.1);
			}
		}
	});
});
