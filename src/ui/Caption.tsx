import type { ReactNode } from 'react';
import styles from './Caption.module.css';

/**
 * What a room says. With `href` the title is a link and the whole room answers to it; rooms with
 * something to play with leave it out and put a <Go> in `children` instead.
 */
export function Caption({
	title,
	text,
	href,
	small,
	top,
	tag,
	mark,
	children
}: {
	title: string;
	text?: ReactNode;
	href?: string;
	small?: boolean;
	top?: boolean;
	/** Paints the title as a label, to read it over a picture. */
	tag?: boolean;
	/** A logo before the title, for the eyes only: the title already names it. */
	mark?: ReactNode;
	children?: ReactNode;
}) {
	const classes = [styles.caption, small && styles.small, top && styles.top, tag && styles.tag];
	return (
		<div data-caption className={classes.filter(Boolean).join(' ')}>
			<h3 className={mark ? `${styles.title} ${styles.marked}` : styles.title}>
				{mark}
				{href ? (
					<a href={href} target="_blank" rel="noreferrer" className={styles.cover}>
						{title}
					</a>
				) : (
					title
				)}
			</h3>
			{text && <p className={styles.text}>{text}</p>}
			{children && <div className={styles.actions}>{children}</div>}
		</div>
	);
}
