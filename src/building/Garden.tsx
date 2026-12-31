import { SceneHost } from '@/motion/SceneHost.tsx';
import styles from './Garden.module.css';

/**
 * The garden at the foot of the building, below the last stop. It is the only canvas of the site: a
 * hundred things that bend at once are cheaper as one picture than as a hundred layers.
 */
export function Garden() {
	return (
		<SceneHost scene="garden" data-garden aria-hidden="true" className={styles.garden}>
			<canvas className={styles.canvas} />
		</SceneHost>
	);
}
