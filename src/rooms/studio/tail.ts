/**
 * The tail of the cat, as numbers: a chain of bones where each one turns on the tip of the one before,
 * so it bends instead of swinging like a stick. The server draws its first instant and `cat-life.ts`
 * the rest.
 */
export const BONES = 18;
/** Length of each bone, in the units of the drawing. */
export const BONE = 3.5;

/** How it lies when nothing moves it, in degrees: it leaves flat and curls up at the tip. */
const REST = [192, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9, 9, 8, 8, 7];

/** How far the wave goes in a frame of 1/60 s: slowly while he sleeps. */
export const pace = (temper: number) => 0.03 + temper * 0.115;

/** Asleep, the tail does the same again after three waves, which are one lap of its drift. */
const WAVES = 3;
export const LAP = Math.PI * 2 * WAVES;

/**
 * How much each bone turns from the one before. A wave travels from the base to the tip, wider the
 * further it gets. `temper` goes from 0, asleep, to 1, furious; `flick` is a sudden jerk of the tip.
 */
export function bend(phase: number, temper = 0, flick = 0): number[] {
	return REST.map((rest, i) => {
		const far = i / (BONES - 1);
		const wave = Math.sin(phase - i * 0.36) * (1.8 + far * 4.4) * (1 + temper * 0.8);
		const drift = Math.sin(phase / WAVES + 1) * 1.5 * far;
		const lift = i === 0 ? temper * 26 : -temper * 2.5 * far;
		return rest + wave + drift + lift + flick * far ** 2 * 9;
	});
}
