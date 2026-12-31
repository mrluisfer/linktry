export type Sky = 'day' | 'night';

/** What the visitor can ask for. `system` follows their device; `auto`, the sun where they are. */
export const THEMES = ['light', 'dark', 'system', 'auto'] as const;
export type Theme = (typeof THEMES)[number];

export const SUNRISE = 6;
export const SUNSET = 19;

/** The sky at an hour of the visitor's own clock. */
export function skyAt(hour: number): Sky {
	return hour >= SUNSET || hour < SUNRISE ? 'night' : 'day';
}

export function skyFor(theme: Theme, hour: number, prefersDark: boolean): Sky {
	if (theme === 'light') return 'day';
	if (theme === 'dark') return 'night';
	if (theme === 'system') return prefersDark ? 'night' : 'day';
	return skyAt(hour);
}

/** Milliseconds from `now` to the next sunrise or sunset. */
export function untilNextSky(now: Date): number {
	const next = new Date(now);
	const hour = now.getHours();
	if (hour >= SUNSET) next.setDate(now.getDate() + 1);
	next.setHours(hour < SUNRISE || hour >= SUNSET ? SUNRISE : SUNSET, 0, 0, 0);
	return next.getTime() - now.getTime();
}
