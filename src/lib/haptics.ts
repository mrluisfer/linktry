/**
 * A short vibration where the browser has one (Android, except Firefox). Browsers reject it before
 * the first touch, so it stays quiet until then. Everywhere else the feedback is visual.
 */
export function buzz(pattern: number | number[]): void {
	if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern);
}
