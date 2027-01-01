import { arcAt, hourAsked, isHigh, skyAt, skyFor } from '@/lib/sky.ts';

test.each([
	[0, 'night'],
	[5, 'night'],
	[6, 'day'],
	[12, 'day'],
	[18, 'day'],
	[19, 'night'],
	[23, 'night']
])('at %i:00 it is %s', (hour, sky) => {
	expect(skyAt(hour)).toBe(sky);
});

test('each theme decides the sky its own way', () => {
	expect(skyFor('light', 0, true)).toBe('day');
	expect(skyFor('dark', 12, false)).toBe('night');
	expect(skyFor('system', 12, true)).toBe('night');
	expect(skyFor('system', 0, false)).toBe('day');
	expect(skyFor('auto', 12, true)).toBe('day');
	expect(skyFor('auto', 0, false)).toBe('night');
});

test.each([
	[6, 0],
	[9.25, 0.25],
	[12.5, 0.5],
	[18.999, 1],
	[19, 0],
	[21.75, 0.25],
	[0.5, 0.5], // the night goes on past midnight
	[5.999, 1]
])('at %d the light has done %d of its way', (hour, arc) => {
	expect(arcAt(hour)).toBeCloseTo(arc, 3);
});

test('the disc is high from 30 degrees over the horizon', () => {
	expect([0, 0.16, 0.17, 0.5, 0.83, 0.84, 1].map(isHigh)).toEqual([
		false,
		false,
		true,
		true,
		true,
		false,
		false
	]);
});

test.each([
	['?hour=7.5', 7.5],
	['?batwing&hour=0', 0],
	['?hour=23.99', 23.99],
	['?hour=24', undefined],
	['?hour=-1', undefined],
	['?hour=abc', undefined],
	['?hour=', undefined],
	['', undefined]
])('%s asks for the hour %s', (search, hour) => {
	expect(hourAsked(search)).toBe(hour);
});
