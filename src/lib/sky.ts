export type Sky = 'day' | 'night';

export const SUNRISE = 6;
export const SUNSET = 19;
export const TIME_ZONE = 'America/Mexico_City';

const clock = new Intl.DateTimeFormat('en-GB', {
	timeZone: TIME_ZONE,
	hour: '2-digit',
	hourCycle: 'h23'
});

/** The building is lit by the hour in Mexico, wherever the visitor is. */
export function skyAt(date: Date): Sky {
	const hour = Number(clock.format(date));
	return hour >= SUNSET || hour < SUNRISE ? 'night' : 'day';
}
