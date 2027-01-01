import type { CSSProperties } from 'react';
import type { Link } from '@content/schema.ts';
import { SceneHost } from '@/motion/SceneHost.tsx';
import { Brand, isBrand } from '@/ui/Brand.tsx';
import styles from './Train.module.css';

/** The id of a wagon, for the map to call it. */
export const wagonId = (link: Link) => `wagon-${link.id}`;

/**
 * A wagon per link, between two cabs. It moves by hand, and always stops with one in the middle: that one
 * opens its doors, and its logo is waiting inside. It has a
 * host of its own because it comes in when it shows itself, and the signs of the room show long before.
 */
export function Train({ links }: { links: Link[] }) {
	return (
		<SceneHost className={styles.rails}>
			<nav aria-label="All my links" data-train className={styles.track}>
				<div className={styles.train}>
					<Cab />
					{links.map((link) => (
						<Wagon key={link.id} link={link} />
					))}
					<Cab last />
				</div>
			</nav>
		</SceneHost>
	);
}

function Wagon({ link }: { link: Link }) {
	return (
		<a
			id={wagonId(link)}
			href={link.url}
			target="_blank"
			rel="noreferrer"
			className={`${styles.car} ${styles.wagon}`}
			style={{ '--paint': link.color } as CSSProperties}
		>
			<span data-body className={styles.body}>
				<span className={styles.door} aria-hidden="true">
					{isBrand(link.id) ? <Brand id={link.id} badge eager /> : '→'}
					<i data-leaf className={styles.leaf} />
					<i data-leaf className={styles.leaf} />
				</span>
				<span className={styles.window} aria-hidden="true" />
				<span className={styles.label}>
					<span data-name className={styles.name}>
						{link.label}
					</span>{' '}
					<small data-handle className={styles.handle}>
						{link.handle}
					</small>
				</span>
			</span>
			<Wheels />
		</a>
	);
}

/** Who drives. The one at the end is the same one, looking back. */
function Cab({ last }: { last?: boolean }) {
	return (
		<span className={`${styles.car} ${styles.cab} ${last ? styles.last : ''}`} aria-hidden="true">
			<span data-body className={styles.body}>
				<span className={styles.windscreen} />
				<span className={styles.lamp} />
			</span>
			<Wheels />
		</span>
	);
}

const Wheels = () => <span className={styles.wheels} aria-hidden="true" />;
