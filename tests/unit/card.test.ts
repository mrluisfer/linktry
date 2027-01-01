import { expect, test } from 'vitest';
import { axisFor, createCard, type Spot } from '@/rooms/cafe/card.ts';

/** How far a spot is from whoever looks once the card has turned a little around an axis. */
const depth = (spot: Spot) => {
	const axis = axisFor(spot);
	return axis.x * spot.y - axis.y * spot.x;
};

test('the side that is touched is the one that sinks', () => {
	expect(axisFor({ x: 1, y: 0 })).toEqual({ x: 0, y: 1 });
	expect(axisFor({ x: -1, y: 0 })).toEqual({ x: 0, y: -1 });
	expect(axisFor({ x: 0, y: -1 })).toEqual({ x: 1, y: 0 });
	expect(axisFor({ x: 0, y: 1 })).toEqual({ x: -1, y: 0 });
	for (let angle = 0; angle < 6.3; angle += 0.2)
		expect(depth({ x: Math.cos(angle), y: Math.sin(angle) })).toBeLessThan(0);
});

test('a touch near the center turns it as a page', () => {
	expect(axisFor({ x: 0.05, y: -0.1 })).toEqual({ x: 0, y: 1 });
});

const rest = (card: ReturnType<typeof createCard>, dt = 1) => {
	let frames = 0;
	while (card.step(dt) && frames < 1000) frames++;
	return (frames * dt) / 60;
};

test('it lifts, goes a little too far and settles in about two seconds', () => {
	const card = createCard();
	card.flip({ x: 0.9, y: 0.2 });
	let [high, far] = [0, 0];
	for (let frame = 0; frame < 60; frame++) {
		card.step(1);
		high = Math.max(high, card.pose().lift);
		far = Math.max(far, card.pose().turn);
	}
	expect(high).toBeGreaterThan(0.95);
	expect(far).toBeGreaterThan(182);
	expect(far).toBeLessThan(200);
	expect(rest(card)).toBeLessThan(2.5);
	expect(card.pose()).toMatchObject({ turn: 180, twist: 0, tilt: { x: 0, y: 0 } });
});

test('it takes the same time on a screen of 60 Hz and on one of 144', () => {
	const turned = (dt: number) => {
		const card = createCard();
		card.flip({ x: 1, y: 0 });
		for (let time = 0; time < 18; time += dt) card.step(dt);
		return card.pose().turn;
	};
	expect(Math.abs(turned(1) - turned(60 / 144))).toBeLessThan(8);
});

test('touched halfway it goes back the way it came', () => {
	const card = createCard();
	card.flip({ x: 0, y: -1 });
	for (let frame = 0; frame < 8; frame++) card.step(1);
	const { axis } = card.pose();
	card.flip({ x: 1, y: 0 });
	rest(card);
	expect(card.pose()).toMatchObject({ turn: 0, base: 0, axis });
});

test('it can start with the back up', () => {
	const card = createCard(1);
	expect(card.pose()).toMatchObject({ base: 1, turn: 0 });
	card.flip({ x: 1, y: 1 });
	card.settle();
	card.flip({ x: 1, y: 1 });
	expect(card.pose().base).toBe(0);
});

test('each turn starts from the face that is up', () => {
	const card = createCard();
	card.flip({ x: 1, y: 0 });
	rest(card);
	expect(card.pose().base).toBe(0);
	card.flip({ x: 0, y: 1 });
	expect(card.pose()).toMatchObject({ base: 1, turn: 0, axis: { x: -1, y: 0 } });
});

test('it says which face is up, and none while it turns', () => {
	const card = createCard();
	expect(card.up()).toBe(0);
	card.flip({ x: 1, y: 0 });
	expect(card.up()).toBeUndefined();
	rest(card);
	expect(card.up()).toBe(1);
	card.flip({ x: 1, y: 0 });
	rest(card);
	expect(card.up()).toBe(0);
});

test('in the hand it is higher than with the pointer over it', () => {
	const card = createCard();
	card.lean({ x: 0.4, y: 0.4 });
	rest(card);
	const over = card.pose().height;
	card.press({ x: 0.4, y: 0.4 });
	card.grab();
	rest(card);
	expect(card.pose().height).toBeGreaterThan(over);
	card.letGo();
	rest(card);
	expect(card.pose().height).toBe(over);
});
