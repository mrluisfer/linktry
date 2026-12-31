import type { CSSProperties } from 'react';
import { TUBES } from '@/lib/boot-script.ts';
import { NEONS } from './neons.ts';
import styles from './Sign.module.css';

/**
 * Each letter is a glass tube, with the light it gives on top. The boot script picks its color on
 * every visit; without JavaScript the whole word keeps `neon`.
 */
function Tubes({ word, first, neon }: { word: string; first: number; neon: string }) {
	const tube = (i: number) => `var(--tube-${(first + i) % TUBES}, ${neon})`;
	return [...word].map((letter, i) => (
		<span
			key={i}
			data-letter
			className={styles.letter}
			style={{ '--order': first + i, '--tube': tube(i) } as CSSProperties}
		>
			{letter}
			<span data-lit className={styles.lit}>
				{letter}
			</span>
		</span>
	));
}

/** Luis's name in neon, on a board bolted to the roof. */
export function Sign({ name }: { name: string }) {
	const [first = '', ...rest] = name.toUpperCase().split(' ');
	const last = rest.join(' ');
	return (
		<h1 className={styles.board}>
			<span className="sr-only">{name}</span>
			<span className={styles.rows} aria-hidden="true">
				<span className={styles.row}>
					<span className={styles.word}>
						<Tubes word={first} first={0} neon={NEONS[0]} />
					</span>
					<span lang="ja" className={`loop ${styles.word} ${styles.kana}`}>
						<Tubes word="ルイス" first={first.length} neon={NEONS[1]} />
					</span>
				</span>
				<span className={styles.row}>
					<Tubes word={last} first={first.length + 3} neon={NEONS[0]} />
				</span>
			</span>
		</h1>
	);
}
