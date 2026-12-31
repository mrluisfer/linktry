import type { CSSProperties } from 'react';
import type { Link } from '@content/schema.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand, isBrand } from '@/ui/Brand.tsx';
import styles from './Train.module.css';

/** The widest platform and what a wagon takes of it: enough copies must run to never see a gap. */
const PLATFORM = 1240;
const WAGON = 221;

/** Without JavaScript the train never leaves, so it has to be moved by hand. */
const BY_HAND = '[data-train] { overflow-x: auto !important; }';

function Wagon({ link, copy }: { link: Link; copy: boolean }) {
	return (
		<a
			href={link.url}
			target="_blank"
			rel="noreferrer"
			className={styles.wagon}
			style={{ background: link.color }}
			{...(copy && { tabIndex: -1, 'aria-hidden': true })}
		>
			<span className={styles.windows} aria-hidden="true">
				<i>{isBrand(link.id) && <Brand id={link.id} eager />}</i>
				<i />
				<i />
				<i />
			</span>
			<span>
				{link.label} <small className="block">{link.handle}</small>
			</span>
		</a>
	);
}

/** Every link rides past the platform. */
export function Train({ site: { links } }: RoomProps) {
	const copies = 1 + Math.ceil(PLATFORM / (links.length * WAGON));
	return (
		<>
			<div className={styles.sign} aria-hidden="true">
				<b lang="ja">ルイス</b>
				<small>Luis</small>
				<div className={styles.bar} />
				<div className={styles.next}>
					<span>← Code</span>
					<span>Music →</span>
				</div>
			</div>
			<div className={styles.track} />
			<noscript>
				<style>{BY_HAND}</style>
			</noscript>
			<nav aria-label="All my links" data-train className={styles.platform}>
				<div className={`loop ${styles.train}`} style={{ '--copies': copies } as CSSProperties}>
					{Array.from({ length: copies }, (_, copy) =>
						links.map((link) => <Wagon key={`${link.id}-${copy}`} link={link} copy={copy > 0} />)
					)}
				</div>
			</nav>
		</>
	);
}
