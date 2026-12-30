import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { BARS } from './bars.ts';
import styles from './Leetcode.module.css';

export function Leetcode({ site }: RoomProps) {
	return (
		<>
			<div className={styles.bars} aria-hidden="true">
				{BARS.map((height) => (
					<span
						key={height}
						data-bar
						className={styles.bar}
						style={{ transform: `translateY(${100 - height}%)` }}
					>
						<span data-sorted className={styles.sorted} />
					</span>
				))}
			</div>
			<Caption small title="LeetCode" href={getLink(site, 'leetcode').url} />
		</>
	);
}
