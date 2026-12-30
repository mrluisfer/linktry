/** Same numbers on every build, so the server and the browser draw the same scene. */
export function seeded(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return state / 2147483647;
	};
}
