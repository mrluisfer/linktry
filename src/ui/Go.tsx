import type { ComponentProps, ReactNode } from 'react';
import styles from './Go.module.css';

type Tone = 'ink' | 'line' | 'cream' | 'mustard' | 'spotify';

/** The way out of a room: a pill link that opens in a new tab. */
export function Go({
	href,
	tone = 'ink',
	children
}: {
	href: string;
	tone?: Tone;
	children: ReactNode;
}) {
	const external = href.startsWith('http');
	return (
		<a
			href={href}
			className={`${styles.go} ${styles[tone]}`}
			{...(external && { target: '_blank', rel: 'noreferrer' })}
		>
			{children}
			<span className={styles.arrow} aria-hidden="true">
				→
			</span>
		</a>
	);
}

/** The same pill for something that happens inside the room. */
export function Pill({ tone = 'cream', ...props }: ComponentProps<'button'> & { tone?: Tone }) {
	return <button type="button" className={`${styles.go} ${styles[tone]}`} {...props} />;
}
