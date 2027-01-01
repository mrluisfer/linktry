import { expect, test } from 'vitest';
import { createGarden, LEAF, MOST_PETALS, plant, stem } from '@/building/garden.ts';
import { wind } from '@/building/wind.ts';
import { seeded } from '@/lib/random.ts';

const garden = (width = 1200) => {
	const model = createGarden(seeded(7));
	model.resize(width);
	return model;
};

test('a wider window adds flowers and moves none', () => {
	const narrow = plant(390).map(({ x }) => x);
	const wide = plant(2560).map(({ x }) => x);
	expect(narrow.length).toBeGreaterThan(4);
	expect(wide.length).toBeGreaterThan(narrow.length * 3);
	expect(wide).toEqual(expect.arrayContaining(narrow));
});

test('the wind never stops, and no flower lies down', () => {
	const model = garden();
	for (let second = 0; second < 60; second++) {
		const before = model.flowers.map(({ lean }) => lean);
		for (let frame = 0; frame < 60; frame++) model.step(1);
		expect(model.flowers.some(({ lean }, i) => Math.abs(lean - before[i]!) > 0.5)).toBe(true);
		for (const { lean, tall } of model.flowers) expect(Math.abs(lean)).toBeLessThan(tall * 0.4);
	}
	expect(wind(0, 0)).not.toBeCloseTo(wind(0, 1));
});

test('a hand over a flower bends it and takes petals of its color', () => {
	const model = garden();
	const flower = model.flowers.at(-1)!;
	const head = stem(flower)[2];
	model.touch({ x: head.x - 40, y: head.y }, { x: head.x + 40, y: head.y });
	expect(flower.speed).toBeGreaterThan(0);
	expect(model.petals.some(({ color }) => color === flower.color)).toBe(true);
});

test('a hand up in the air takes nothing, and one that rests neither', () => {
	const model = garden();
	model.touch({ x: -600, y: -320 }, { x: 600, y: -320 });
	const head = stem(model.flowers[0]!)[2];
	model.touch(head, head);
	expect(model.petals).toEqual([]);
});

test('a tap takes petals too', () => {
	const model = garden();
	const head = stem(model.flowers[0]!)[2];
	model.touch(head, head, 70);
	expect(model.petals.length).toBeGreaterThan(0);
});

test('a hand among the stems takes bits of leaf', () => {
	const model = garden();
	for (let i = 0; i < 6; i++) model.touch({ x: -600, y: -30 }, { x: 600, y: -30 });
	expect(model.petals.some(({ color }) => color === LEAF)).toBe(true);
});

test('petals fall, rest on the grass and go, however many there were', () => {
	const model = garden();
	for (let i = 0; i < 200; i++) model.touch({ x: -600, y: -110 }, { x: 600, y: -110 });
	expect(model.petals).toHaveLength(MOST_PETALS);
	const fallen = [...model.petals];
	for (let frame = 0; frame < 60 * 15; frame++) model.step(1);
	expect(fallen.every(({ life }) => life <= 0)).toBe(true);
	expect(model.petals.length).toBeLessThan(8);
});
