/** How many moments of the trip there are in each second. */
export const RATE = 30;

/** How much closer the moon looks with the cloud in front: Zuiun.module.css draws its glow at this size. */
export const CLOSER = 1.6;
/** And how much wider than the moon is the drawing, there too. */
const WIDER = 2;
/** What sticks out of the middle of the drawing at each side, in widths of it. */
const FRONT = 0.55;
const BACK = 1.05;

export type Moment = {
	/** From the middle of the sun or the moon, in pixels. */
	x: number;
	y: number;
	/** Where its front points to, in degrees, and how far behind its ribbons are. */
	slope: number;
	lag: number;
	/** 1 is how fast it goes in the open sky. */
	speed: number;
	/** How much its spirals have turned, in degrees. */
	roll: number;
	/** From 0 to 1: how close the disc looks, and how dark the cloud is against it. */
	light: number;
	shade: number;
};

/** From 0, farther than `far`, to 1, closer than `close`, without corners. */
const ramp = (distance: number, far: number, close: number) => {
	const t = Math.max(0, Math.min(1, (far - distance) / (far - close)));
	return t * t * (3 - 2 * t);
};

/**
 * The whole trip of a cloud `size` wide, in a window `width` wide with the sun or the moon at `middle`. It
 * crosses from the left to the right, up and down as on slow waves. It comes fast, takes its time in front
 * of the disc and goes away faster.
 */
export function planTrip(width: number, middle: number, size: number): Moment[] {
	const disc = ((size / WIDER) * CLOSER) / 2;
	const end = width - middle + size * BACK;
	const wave = (2 * Math.PI) / Math.max(460, width * 0.7);
	const deep = size * 0.17;
	const seconds = 1 / RATE;
	const trip: Moment[] = [];
	let x = -middle - size * FRONT;
	let roll = 0;
	// The ribbons are light: they take a while to know that the cloud has turned.
	let trail: number | undefined;
	while (x < end) {
		const distance = Math.abs(x);
		const slow = ramp(distance, disc * 3.2, disc * 0.3);
		const speed = (x > 0 ? 1.35 : 1.1) * (1 - slow) + 0.42 * slow;
		const slope = (Math.atan((deep * wave * Math.sin(x * wave)) / 2) * 0.8 * 180) / Math.PI;
		trail ??= slope;
		trail += (slope - trail) * seconds * 2.2;
		trip.push({
			x,
			// On top of a wave right in front of the disc, and level.
			y: (deep * (1 - Math.cos(x * wave))) / 2 + Math.sin((trip.length / RATE) * 2.2) * size * 0.01,
			slope,
			lag: trail - slope,
			speed,
			roll,
			light: ramp(distance, disc * 4, disc * 1.4),
			shade: ramp(distance, disc * 1.9, disc * 0.8)
		});
		x += (70 + width * 0.085) * speed * seconds;
		roll += speed * seconds * 26;
	}
	return trip;
}
