import { skyAt } from '@/lib/sky.ts';

test.each([
	['2026-12-29T18:00:00Z', 'day'], // 12:00 in Mexico
	['2026-12-30T00:59:00Z', 'day'], // 18:59
	['2026-12-30T01:00:00Z', 'night'], // 19:00
	['2026-12-29T11:59:00Z', 'night'], // 5:59
	['2026-12-29T12:00:00Z', 'day'], // 6:00
	['2026-12-29T06:30:00Z', 'night'] // 0:30
])('%s is %s', (iso, sky) => {
	expect(skyAt(new Date(iso))).toBe(sky);
});
