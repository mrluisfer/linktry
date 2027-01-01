import { expect, test } from 'vitest';
import { advance, landing, nearest, sway, type Ride } from '@/rooms/station/ride.ts';

/** Every frame of a trip, until it stops. */
function travel(from: Ride, goal: number, dt = 1) {
	const trip = [from];
	while (trip.length < 600) {
		const now = advance(trip.at(-1)!, goal, dt);
		trip.push(now);
		if (now.at === goal && now.speed === 0) return trip;
	}
	throw new Error('It never arrives');
}

const STOPS = [0, 224, 448, 672, 896, 1120, 1344, 1568];

test('it stops exactly at the wagon, without going past it, on fast and slow screens', () => {
	for (const dt of [0.42, 1, 2, 3])
		for (const goal of [1, 40, 224, 1568, -900]) {
			const trip = travel({ at: 0, speed: 0 }, goal, dt);
			for (const { at } of trip) expect(Math.abs(at)).toBeLessThanOrEqual(Math.abs(goal) + 1e-9);
		}
});

test('the next wagon takes about a second, and the whole train less than two and a half', () => {
	expect(travel({ at: 0, speed: 0 }, 224).length).toBeLessThan(75);
	expect(travel({ at: 0, speed: 0 }, 1568).length).toBeLessThan(150);
});

test('its speed never jumps, not even when the goal changes on the way', () => {
	let ride: Ride = { at: 0, speed: 0 };
	for (let frame = 0; frame < 200; frame++) {
		const next = advance(ride, frame < 20 ? 1568 : 224, 1);
		if (next.at !== 224) expect(Math.abs(next.speed - ride.speed)).toBeLessThanOrEqual(1.5);
		ride = next;
	}
	expect(ride).toEqual({ at: 224, speed: 0 });
});

test('thrown by a hand, it lands on a wagon further on; let go at rest, on the closest one', () => {
	expect(landing(STOPS, { at: 100, speed: 0 })).toBe(0);
	expect(landing(STOPS, { at: 130, speed: 0 })).toBe(1);
	expect(landing(STOPS, { at: 60, speed: 14 })).toBe(1);
	expect(landing(STOPS, { at: 60, speed: 28 })).toBe(3);
	expect(landing(STOPS, { at: 60, speed: -90 })).toBe(0);
	expect(landing(STOPS, { at: 1500, speed: 90 })).toBe(7);
	expect(nearest(STOPS, 5000)).toBe(7);
});

test('the wagons lean back when it pulls, and end up straight', () => {
	let body = { lean: 0, turn: 0 };
	for (let frame = 0; frame < 20; frame++) body = sway(body, 0.75, 1);
	expect(body.lean).toBeLessThan(-0.5);
	for (let frame = 0; frame < 240; frame++) {
		body = sway(body, 0, 1);
		expect(Math.abs(body.lean)).toBeLessThanOrEqual(2);
	}
	expect(body).toEqual({ lean: 0, turn: 0 });
});
