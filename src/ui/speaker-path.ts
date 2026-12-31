const WAVES = ['M15.5 9a4.5 4.5 0 0 1 0 6', 'M18 6.5a8 8 0 0 1 0 11'];

/** The drawing of a speaker, in a box of 24: crossed out, or with one or two waves. */
export function speakerPath(waves: 0 | 1 | 2): string {
	const sound = waves === 0 ? 'M16 9.5l5 5m0-5-5 5' : WAVES.slice(0, waves).join('');
	return `M4 9.5v5h3.5L12 19V5L7.5 9.5Z${sound}`;
}
