import Image from 'next/image';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Blinds } from './Blinds.tsx';
import styles from './Portfolio.module.css';

/** The window of the studio: the portfolio is the view, behind the blinds. */
export function Portfolio({ site }: RoomProps) {
	return (
		<>
			<div className={styles.glass}>
				<Image
					src="/images/portfolio-ss.webp"
					alt=""
					fill
					sizes="(min-width: 780px) 560px, 100vw"
					className="object-cover object-top-left"
				/>
			</div>
			<Blinds />
			<Caption tag title="Portfolio →" href={site.websiteUrl} />
		</>
	);
}
