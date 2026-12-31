/** The chance on the first goal, and what each goal without it adds to the next one. */
const GROWS = 0.02;
/** After one, this many goals go by without another. */
const RESTS = 10;

/**
 * Whether a goal brings the shout of someone famous. It is rare, but it does come: one in four people hear
 * it within five goals, and two in three within ten.
 */
export function celebrations(random: () => number = Math.random): () => boolean {
	let waited = 0;
	return () => {
		waited += 1;
		if (random() >= waited * GROWS) return false;
		waited = -RESTS;
		return true;
	};
}
