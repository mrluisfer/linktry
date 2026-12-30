import { getLink } from '@/lib/lookup.ts';
import { Lazy } from '@/motion/Lazy.tsx';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './BusinessCard.module.css';
import { FlipCard } from './FlipCard.tsx';

export function BusinessCard({ site }: RoomProps) {
	const linkedin = getLink(site, 'linkedin');
	return (
		<>
			<Lazy>
				<FlipCard
					front={
						<>
							<span>
								<b className={styles.name}>{site.name}</b>
								<span lang="ja">ルイス・アルバレス</span>
							</span>
							<span>
								{site.role}
								<br />
								{site.location}
							</span>
						</>
					}
					back={
						<>
							<b className={styles.logo}>in</b>
							{linkedin.count} connections
						</>
					}
				/>
			</Lazy>
			<Caption small title="LinkedIn" text="My business card. Turn it over." href={linkedin.url} />
		</>
	);
}
