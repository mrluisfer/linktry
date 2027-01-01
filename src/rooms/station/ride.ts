/**
 * How the train goes from one wagon to another, as numbers. Distances are pixels, and time counts frames
 * of 1/60 s, as in onFrame().
 */

/** How hard it pulls away, and how fast it may go. */
const PULL = 0.75;
const FASTEST = 28;
/** The brakes are twice as strong as the motor. */
const BRAKE = 2 * PULL;
/** The last meters: each frame it covers this part of what is left, and never less than a crawl. */
const APPROACH = 0.15;
const CRAWL = 0.5;

export type Ride = { at: number; speed: number };

/** One frame towards the goal. It keeps the speed it had, so changing the goal on the way is not a jolt. */
export function advance({ at, speed }: Ride, goal: number, dt: number): Ride {
	const left = Math.abs(goal - at);
	const way = Math.sign(goal - at);
	// The most it may run and still be able to stop there.
	const wanted = Math.max(CRAWL, Math.min(FASTEST, Math.sqrt(2 * PULL * left), APPROACH * left));
	const change = way * wanted - speed;
	const limit = (speed * change < 0 ? BRAKE : PULL) * dt;
	const next = speed + Math.max(-limit, Math.min(limit, change));
	const arrives = left <= Math.abs(next) * dt && Math.abs(next) <= Math.max(CRAWL, 2 * BRAKE);
	return arrives && next * way >= 0 ? { at: goal, speed: 0 } : { at: at + next * dt, speed: next };
}

/** The stop closest to a place. */
export const nearest = (stops: number[], place: number) =>
	stops.reduce(
		(best, stop, i) => (Math.abs(stop - place) < Math.abs(stops[best]! - place) ? i : best),
		0
	);

/** The stop where it ends when a hand lets it go: the one closest to where it would roll to a halt. */
export const landing = (stops: number[], { at, speed }: Ride) =>
	nearest(stops, at + (speed * Math.abs(speed)) / (2 * PULL));

/** The wagons over their wheels: how far they lean (degrees), and how fast that changes. */
export type Sway = { lean: number; turn: number };

const MOST = 2;
const SPRING = 0.05;
const DAMPING = 0.2;

/** They stay behind when the train pulls, go forward when it brakes, and rock once or twice after it. */
export function sway({ lean, turn }: Sway, pull: number, dt: number): Sway {
	const push = Math.max(-MOST, Math.min(MOST, -2.4 * pull));
	const next = turn + (SPRING * (push - lean) - DAMPING * turn) * dt;
	const now = lean + next * dt;
	return Math.abs(now) + Math.abs(next) < 0.01 && pull === 0
		? { lean: 0, turn: 0 }
		: { lean: Math.max(-MOST, Math.min(MOST, now)), turn: next };
}
