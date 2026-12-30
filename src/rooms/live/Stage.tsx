import type { CSSProperties } from 'react';
import Image from 'next/image';
import { seeded } from '@/lib/random.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import styles from './Stage.module.css';

const beam = (x: string, light: string, time: string, start: string) =>
	({ '--x': x, '--light': light, '--time': time, '--start': start }) as CSSProperties;

const beams = [
	beam('20%', 'var(--coral)', '3.4s', '0s'),
	beam('50%', '#7a5cff', '4.3s', '-2s'),
	beam('80%', 'var(--mustard)', '3.8s', '-1s')
];

const random = seeded(11);
const crowd = Array.from({ length: 17 }, (_, i) => ({
	armUp: i % 4 === 1,
	style: { height: `${52 + random() * 40}%`, animationDelay: `-${random().toFixed(2)}s` }
}));

export function Stage({ site: { music } }: RoomProps) {
	return (
		<>
			<div className={styles.show} aria-hidden="true">
				{beams.map((style, i) => (
					<span key={i} className={`loop ${styles.beam}`} style={style} />
				))}
				<div className={`loop ${styles.record}`}>
					<Image src={music.cover} alt="" width={225} height={300} className={styles.cover} />
				</div>
				<div className={styles.crowd}>
					{crowd.map(({ armUp, style }, i) => (
						<span
							key={i}
							className={`loop ${styles.fan} ${armUp ? styles.armUp : ''}`}
							style={style}
						/>
					))}
				</div>
			</div>
			<Caption title={`${music.title}: ${music.count}`} text={<span lang="es">{music.line}</span>}>
				<Go href={music.url} tone="spotify">
					Listen on Spotify
				</Go>
			</Caption>
		</>
	);
}
