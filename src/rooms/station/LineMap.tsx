import type { CSSProperties } from 'react';
import type { Link } from '@content/schema.ts';
import { Brand, isBrand } from '@/ui/Brand.tsx';
import styles from './LineMap.module.css';
import { wagonId } from './Train.tsx';

/**
 * Every stop of the line. Each one goes to its wagon, so it works before the scene, and without it. On a
 * phone the line is a loop: it goes along the top and comes back below, and so do the stops.
 */
export function LineMap({ links }: { links: Link[] }) {
	const half = Math.ceil(links.length / 2);
	return (
		<nav aria-label="Line map" className={styles.map}>
			<ol
				className={styles.line}
				style={{ '--stops': links.length, '--half': half } as CSSProperties}
			>
				{links.map((link, i) => {
					const back = i >= half;
					const place = { '--row': back ? 2 : 1, '--column': back ? 2 * half - i : i + 1 };
					return (
						<li key={link.id} className={styles.place} style={place as CSSProperties}>
							<a href={`#${wagonId(link)}`} data-stop-of={wagonId(link)} className={styles.stop}>
								<span className={styles.dot} aria-hidden="true">
									{isBrand(link.id) && <Brand id={link.id} />}
								</span>
								<span className={styles.name}>
									{link.label}
									<span className="sr-only"> wagon</span>
								</span>
							</a>
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
