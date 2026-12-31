/** Heights of the LeetCode bars, in percent, before anyone sorts them. */
export const BARS = [70, 30, 95, 48, 82, 20, 60];
/** Width of a bar and of the gap beside it, in percent: seven bars and six gaps make 100. */
export const GAP = 6;
export const BAR = (100 - GAP * (BARS.length - 1)) / BARS.length;

/**
 * The code they turn into: once sorted, the first bar becomes the first line, and so on. Widths and
 * indents in percent.
 */
export const CODE = [
	{ width: 46, indent: 0, color: 'var(--grape)' },
	{ width: 62, indent: 9, color: 'var(--ink)' },
	{ width: 38, indent: 18, color: 'var(--teal)' },
	{ width: 66, indent: 18, color: 'var(--coral)' },
	{ width: 44, indent: 9, color: 'var(--ink)' },
	{ width: 74, indent: 9, color: 'var(--grape)' },
	{ width: 88, indent: 0, color: 'var(--teal)' }
];
