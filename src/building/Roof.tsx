import type { Site } from '@content/schema.ts';
import { SceneHost } from '@/motion/SceneHost.tsx';
import styles from './Roof.module.css';
import { Sign } from './Sign.tsx';
import { Sky } from './Sky.tsx';
import { Mast, Tower } from './Tower.tsx';

/** The first screen: the name in neon and the antenna, with a light per floor. */
export function Roof({ site }: { site: Site }) {
	return (
		<SceneHost as="header" scene="sign" id="rf" data-stop="rf" className={styles.roof}>
			<Sky />
			<div className={styles.deck}>
				<div className={styles.truss} aria-hidden="true" />
				<Mast />
				<Sign name={site.name} />
				<Tower site={site} />
			</div>
		</SceneHost>
	);
}
