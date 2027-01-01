import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import styles from './BusinessCard.module.css';
import { FlipCard } from './FlipCard.tsx';

export function BusinessCard({ site }: RoomProps) {
	const linkedin = getLink(site, 'linkedin');
	return (
		<>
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
						<span className={styles.logo}>
							<Brand id="linkedin" />
						</span>
						{linkedin.count} connections
					</>
				}
			/>
			<Caption
				small
				title="LinkedIn"
				mark={<Brand id="linkedin" badge />}
				text="Turn it over, move it, draw on it."
				href={linkedin.url}
				apart
			/>
		</>
	);
}
