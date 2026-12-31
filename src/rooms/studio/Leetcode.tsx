import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { BAR, BARS, CODE, GAP } from './bars.ts';
import styles from './Leetcode.module.css';

/** An algorithm from start to end: a mess, some order, and the code that did it. */
export function Leetcode({ site }: RoomProps) {
	return (
		<>
			<div data-stage className={styles.stage} aria-hidden="true">
				{BARS.map((height, i) => (
					<span
						key={height}
						data-bar
						className={styles.bar}
						style={{ left: `${i * (BAR + GAP)}%`, width: `${BAR}%`, height: `${height}%` }}
					>
						<span data-color className={styles.color} style={{ background: CODE[i]!.color }} />
					</span>
				))}
				<span data-more className={styles.more} />
			</div>
			<Caption
				small
				title="LeetCode"
				mark={<Brand id="leetcode" badge />}
				href={getLink(site, 'leetcode').url}
			/>
		</>
	);
}
