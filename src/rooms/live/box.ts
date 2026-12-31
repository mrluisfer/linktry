/**
 * Takes records out of a box at random. None comes back until all of them have been out, and never the
 * same one twice in a row.
 */
export function boxOf<T>(records: readonly T[], random: () => number = Math.random): () => T {
	let left: T[] = [];
	let last: T | undefined;
	return () => {
		if (left.length === 0) left = records.filter((record) => record !== last);
		const [record] = left.splice(Math.floor(random() * left.length), 1);
		// Only with a single record: there is no other.
		return (last = record ?? records[0]!);
	};
}
