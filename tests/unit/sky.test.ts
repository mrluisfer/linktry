import { skyAt, skyFor, untilNextSky } from '@/lib/sky.ts';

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
	['2026-12-30T05:30:00', 0.5],
	['2026-12-30T06:00:00', 13],
	['2026-12-30T18:45:00', 0.25],
	['2026-12-31T19:00:00', 11] // over midnight, month and year
])('from %s the sky changes in %d hours', (now, hours) => {
	expect(untilNextSky(new Date(now)) / 3_600_000).toBe(hours);
});
