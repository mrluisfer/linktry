import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Figma.module.css';

/** A cursor named Luis stretching a shape. Every part moves with transforms, so none is redrawn. */
export function Figma({ site }: RoomProps) {
	const loop = (name: string | undefined) => `loop ${styles.part} ${name}`;
	return (
		<>
			<div className={styles.selection} aria-hidden="true">
				<span className={loop(styles.shape)}>
					<span className={loop(styles.warm)} />
				</span>
				<span className={loop(styles.top)} />
				<span className={loop(styles.left)} />
				<span className={loop(styles.right)}>
					<span className={loop(styles.left)} />
				</span>
				<span className={loop(styles.bottom)}>
					<span className={loop(styles.top)} />
				</span>
				<span className={styles.handle} />
				<span className={loop(styles.right)}>
					<span className={`${styles.handle} ${styles.end}`} />
				</span>
				<span className={loop(styles.bottom)}>
					<span className={styles.handle} />
				</span>
				<span className={loop(styles.corner)}>
					<span className={`${styles.handle} ${styles.end}`} />
					<span className={styles.cursor}>
						<svg width="26" viewBox="0 0 24 24">
							<path fill="#1b1626" stroke="#fff1d9" strokeWidth="1.6" d="m3 2 17 8-7 3-3 7Z" />
						</svg>
						<span className={styles.name}>Luis</span>
					</span>
				</span>
			</div>
			<Caption
				small
				title="Figma"
				mark={<Brand id="figma" badge />}
				href={getLink(site, 'figma').url}
			/>
		</>
	);
}
