import Image from 'next/image';
import type { Site } from '@content/schema.ts';
import styles from './Guide.module.css';

/** The floor guide by the entrance: who lives here and a plain link to each floor. */
export function Guide({ site }: { site: Site }) {
	return (
		<nav aria-label="Floor guide" className={`glass ${styles.guide}`}>
			<Image
				src={site.portrait.src}
				alt={site.portrait.alt}
				width={58}
				height={58}
				loading="eager"
				className={styles.portrait}
			/>
			<p className={styles.greeting}>{site.greeting}</p>
			<ul className={styles.list}>
				{site.floors.map((floor) => (
					<li key={floor.id}>
						<a href={`#${floor.id}`} className={styles.link}>
							<span className={styles.sign}>{floor.sign}</span>
							{floor.name}
							<span lang="ja" className={styles.jp}>
								{floor.jp}
							</span>
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
