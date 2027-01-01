/**
 * A card that turns over, as numbers. The side that is touched sinks, and the card goes over that way:
 * it lifts off the table, twists a little, slides and settles. `hold-card.ts` puts it on the page.
 */

/** A point of the card, from its center: (-1, -1) is the top left corner and (1, 1) the bottom right. */
export type Spot = { x: number; y: number };

type Spring = { at: number; speed: number; pull: number; brake: number };

const HALF_TURN = 180;
/** What the finger adds to the turn, in degrees per frame. */
const FLICK = 2.8;
/** How much it leans, in degrees, with the pointer over an edge and with a finger pressing there. */
const LEAN = 9;
const PRESS = 17;
/** How high it is, in px, with the pointer over it, with a finger pressing and in the hand. */
const HEIGHT = { over: 12, pressed: -8, grabbed: 34 };
/** This close to lying down, a new touch starts a new turn. Before that, it undoes the one it is in. */
const LANDED = 22;
/** Near the center there is no side to speak of. */
const CENTER = 0.16;

const spring = (pull: number, brake: number): Spring => ({ at: 0, speed: 0, pull, brake });

function move(spring: Spring, goal: number, dt: number): boolean {
	spring.speed += ((goal - spring.at) * spring.pull - spring.speed * spring.brake) * dt;
	spring.at += spring.speed * dt;
	if (Math.abs(goal - spring.at) > 0.04 || Math.abs(spring.speed) > 0.02) return true;
	spring.at = goal;
	spring.speed = 0;
	return false;
}

/** The axis that sinks a spot: a turn around it takes that side away from whoever looks. */
export function axisFor({ x, y }: Spot): Spot {
	if (Math.hypot(x, y) < CENTER) return { x: 0, y: 1 };
	// The nearest edge counts more than the other: only a corner turns it really askew.
	const [across, down] = [x * Math.abs(x), y * Math.abs(y)];
	const length = Math.hypot(across, down);
	return { x: -down / length || 0, y: across / length || 0 };
}

/** `base` is the face that looks up while it lies still: the front, 0, or the back, 1. */
export function createCard(base: 0 | 1 = 0) {
	const turn = spring(0.0108, 0.14);
	const tiltX = spring(0.05, 0.22);
	const tiltY = spring(0.05, 0.22);
	const twist = spring(0.018, 0.085);
	const driftX = spring(0.026, 0.15);
	const driftY = spring(0.026, 0.15);
	const height = spring(0.05, 0.24);
	const all = [turn, tiltX, tiltY, twist, driftX, driftY, height];

	let axis = axisFor({ x: 0, y: 0 });
	let goal = 0;
	let over: Spot | undefined;
	let pressed = false;
	let grabbed = false;

	return {
		/** The pointer is over a spot, or over none. */
		lean(spot: Spot | undefined) {
			over = spot;
			if (!spot) pressed = false;
		},
		press(spot: Spot) {
			over = spot;
			pressed = true;
		},
		/** The hand takes it, to put it somewhere else. */
		grab() {
			pressed = false;
			grabbed = true;
		},
		letGo() {
			pressed = false;
			grabbed = false;
		},

		flip(spot: Spot) {
			if (Math.abs(goal - turn.at) > LANDED) {
				goal = HALF_TURN - goal;
				return;
			}
			// It starts from flat. What it had left to settle goes on as a tilt around the same axis.
			const rest = turn.at - goal;
			tiltX.at += rest * axis.x;
			tiltY.at += rest * axis.y;
			if (goal) base = base ? 0 : 1;
			axis = axisFor(spot);
			goal = HALF_TURN;
			turn.at = 0;
			turn.speed = FLICK;
			// A push off the center also spins it on the table, and slides it.
			twist.speed += spot.x * 0.5 + spot.x * spot.y * 1.3;
			driftX.speed += axis.y * 1.5;
			driftY.speed -= axis.x * 1.5;
		},

		/** Everything where it has to end, without the trip. */
		settle() {
			for (const part of all) part.at = part.speed = 0;
			turn.at = goal;
		},

		/** `dt` counts frames of 1/60 s. Says whether something still moves. */
		step(dt: number): boolean {
			const most = pressed ? PRESS : LEAN;
			const lean = over ? { x: -over.y * most, y: over.x * most } : { x: 0, y: 0 };
			const high = grabbed ? 'grabbed' : pressed ? 'pressed' : over && 'over';
			let moving = false;
			// In small steps, so it turns the same at 60 and at 144 frames per second.
			const steps = Math.max(1, Math.ceil(dt / 0.5));
			for (let i = 0; i < steps; i++) {
				moving = [
					move(turn, goal, dt / steps),
					move(tiltX, lean.x, dt / steps),
					move(tiltY, lean.y, dt / steps),
					move(twist, 0, dt / steps),
					move(driftX, 0, dt / steps),
					move(driftY, 0, dt / steps),
					move(height, high ? HEIGHT[high] : 0, dt / steps)
				].includes(true);
			}
			return moving;
		},

		/** The face that looks up, or none while it turns. */
		up(): 0 | 1 | undefined {
			if (Math.abs(goal - turn.at) > LANDED) return undefined;
			return goal ? (base ? 0 : 1) : base;
		},

		pose() {
			const angle = (turn.at * Math.PI) / HALF_TURN;
			return {
				base,
				axis,
				turn: turn.at,
				/** 1 lying down and 0 on its edge. */
				flat: Math.abs(Math.cos(angle)),
				/** 0 on the table and 1 at the top of the turn. */
				lift: Math.max(0, Math.sin(angle)),
				tilt: { x: tiltX.at, y: tiltY.at },
				twist: twist.at,
				drift: { x: driftX.at, y: driftY.at },
				height: height.at
			};
		}
	};
}
