import localFont from 'next/font/local';

/** Signs and titles. */
const dela = localFont({ src: './dela-gothic-one.woff2', weight: '400', variable: '--font-dela' });

/** Everything you read. */
const zen = localFont({
	src: [
		{ path: './zen-kaku-gothic-new-700.woff2', weight: '700' },
		{ path: './zen-kaku-gothic-new-900.woff2', weight: '900' }
	],
	variable: '--font-zen'
});

/** LED displays and the terminal. */
const dot = localFont({
	src: './dot-gothic-16.woff2',
	weight: '400',
	variable: '--font-dot',
	preload: false
});

export const fontVariables = `${dela.variable} ${zen.variable} ${dot.variable}`;
