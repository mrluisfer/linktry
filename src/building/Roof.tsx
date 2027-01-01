import type { Site } from '@content/schema.ts';
import { SceneHost } from '@/motion/SceneHost.tsx';
import { Ridge } from './Eave.tsx';
import styles from './Roof.module.css';
import { Bough, SakuraPaint } from './Sakura.tsx';
import { Sign } from './Sign.tsx';
import { Sky } from './Sky.tsx';

/**
 * The first screen: the sky, and on top of the building the sign of who lives in it. A cherry branch comes up on
 * each side, from behind the roof, and the same wind moves them and the lanterns.
 */
export function Roof({ site }: { site: Site }) {
	return (
		<SceneHost as="header" scene="wind" id="rf" data-stop="rf" className={styles.roof}>
			<Sky />
			<SakuraPaint />
			<div className={styles.top}>
				<Bough of="left" className={`${styles.bough} ${styles.left}`} />
				<Bough of="right" className={`${styles.bough} ${styles.right}`} />
				<Bough of="slimLeft" className={`${styles.slim} ${styles.left}`} />
				<Bough of="slimRight" className={`${styles.slim} ${styles.right}`} />
				<Sign name={site.name} kana={site.kana} welcome={site.welcome} />
			</div>
			<Ridge className={styles.ridge} />
		</SceneHost>
	);
}
