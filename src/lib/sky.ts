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

/**
 * How much of its way across the sky the light has done at an hour, decimals included: 0 as it rises, 1 as it
 * sets. The theme says if it is the sun or the moon, and only the clock says where it is.
 */
export function arcAt(hour: number): number {
	const day = SUNSET - SUNRISE;
	return skyAt(hour) === 'day' ? (hour - SUNRISE) / day : ((hour - SUNSET + 24) % 24) / (24 - day);
}

/** At 30 degrees over the horizon or more, nothing covers the disc. */
export const isHigh = (arc: number) => arc >= 1 / 6 && arc <= 5 / 6;

/** The hour in `?hour=7.5`, to look at the building at any time of the day while working on it. */
export function hourAsked(search: string): number | undefined {
	const asked = new URLSearchParams(search).get('hour');
	const hour = Number(asked);
	return asked && hour >= 0 && hour < 24 ? hour : undefined;
}
