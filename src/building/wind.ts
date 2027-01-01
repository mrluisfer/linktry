/** How long the wind takes to do the same again, in seconds. Everything in it turns a whole number of times. */
export const LAP = 60;
const TURN = (Math.PI * 2) / LAP;

/** Two breezes and a gust, all of them on their way to the right. It never stands still. `x` is from the middle. */
export function wind(x: number, time: number): number {
	const gust = Math.max(0, Math.sin(time * TURN * 3 - x * 0.0022));
	return (
		Math.sin(time * TURN * 9 - x * 0.006) * 0.55 +
		Math.sin(time * TURN * 18 - x * 0.015) * 0.2 +
		gust * gust * 0.7
	);
}

/** How many times a second the places of a piece are written down. STEPS has to be a multiple of it. */
export const RATE = 10;
/** How long a piece takes to forget that it was at rest, in seconds. */
export const WAKE = 6;
const STEPS = 60;
const BRAKE = 0.06;

/**
 * Something that bends where it is born, or swings from where it hangs. These are its angles, in degrees, from its
 * rest at `from` and for as many `seconds`. It follows the wind a little late, and goes past its place before it
 * rests. `reach` is how far a strong wind takes it, to the left if it is under 0, and `spring` how soon it comes back:
 * a thin twig does it faster than a thick branch.
 */
function follow(reach: number, spring: number, x: number, from: number, seconds: number) {
	const angles = [0];
	let angle = 0;
	let speed = 0;
	const steps = Math.round(seconds * STEPS);
	for (let step = 1; step <= steps; step++) {
		const time = from + step / STEPS;
		const force = wind(x, time);
		// Blossoms tremble more the harder it blows.
		const tremble = Math.sin(time * TURN * 58 + x * 0.05) * 0.16 * Math.abs(force);
		speed += ((force + tremble) * reach - angle) * spring - speed * BRAKE;
		angle += speed;
		if (step % (STEPS / RATE) === 0) angles.push(angle);
	}
	return angles;
}

/** How it leaves its rest, if the wind finds it at `from`. It may take its time, but never less than WAKE. */
export const wake = (reach: number, spring: number, x: number, from: number, seconds = WAKE) =>
	follow(reach, spring, x, from, seconds);

/** Where it is in each moment of a lap of the wind: it ends as it began, so it goes round for ever. */
export const lap = (reach: number, spring: number, x: number) =>
	follow(reach, spring, x, -WAKE, WAKE + LAP).slice(WAKE * RATE);
