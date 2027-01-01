import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Crest, Exit } from './Exit.tsx';
import styles from './Footer.module.css';

/**
 * The last stop: the building comes down to the garden and the visitor walks out. Its sign says where they
 * are and where they may go on from here, each place with the number of its exit.
 */
export function Footer({ site, github }: RoomProps) {
	return (
		<footer className={styles.footer}>
			<Exit />
			<div className={styles.sign}>
				<p className={styles.stop}>
					<Crest className={styles.crest} />
					<span className={styles.name}>
						Last stop.{' '}
						<span lang="ja" className={styles.jp}>
							終点
						</span>
					</span>{' '}
					<span className={styles.thanks}>Thanks for visiting.</span>
				</p>
				<a
					href={site.repositoryUrl}
					target="_blank"
					rel="noreferrer"
					className={`${styles.way} ${styles.left}`}
				>
					<Arrow />
					<span>
						<Number of={1} />
						<span className={styles.place}>
							<Brand id="github" />
							See the code
							<svg viewBox="0 0 24 24" className={styles.star} aria-hidden="true">
								<path d="m12 1.8 3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9Z" />
							</svg>
							{github.stars}
							<span className="sr-only"> stars</span>
						</span>
					</span>
				</a>
				<a
					href={`${site.repositoryUrl}/blob/main/CREDITS.md`}
					target="_blank"
					rel="noreferrer"
					className={`${styles.way} ${styles.right}`}
				>
					<span>
						<Number of={2} />
						<span className={styles.place}>
							<svg viewBox="0 0 24 24" className={styles.heart} aria-hidden="true">
								<path d="M12 21C5 15.8 2 12.3 2 8.3A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.3c0 4-3 7.5-10 12.7Z" />
							</svg>
							Credits
						</span>
					</span>
					<Arrow />
				</a>
			</div>
		</footer>
	);
}

/** Which of the exits it is, as the signs of any station in Japan say it. */
function Number({ of }: { of: number }) {
	return (
		<span className={styles.number}>
			<span lang="ja">出口</span> Exit <b>{of}</b>{' '}
		</span>
	);
}

/** It points to the left: the one at the right turns it. */
function Arrow() {
	return (
		<svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
			<path d="M21 12H4M11.5 4 3.5 12l8 8" />
		</svg>
	);
}
