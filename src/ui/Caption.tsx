import type { ReactNode } from 'react';
import styles from './Caption.module.css';

/**
 * What a room says. With `href` the title is a link and the whole room answers to it. In a room with
 * something to play with, the link is only its title, with `apart`, or a <Go> in `children`.
 */
export function Caption({
	title,
	text,
	href,
	apart,
	small,
	top,
	tag,
	mark,
	children
}: {
	title: string;
	text?: ReactNode;
	href?: string;
	/** Keeps the link in the title: the rest of the room does something else. */
	apart?: boolean;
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
					<a
						href={href}
						target="_blank"
						rel="noreferrer"
						className={apart ? styles.apart : styles.cover}
					>
						{title}
						{apart && (
							<span className={styles.arrow} aria-hidden="true">
								→
							</span>
						)}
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
