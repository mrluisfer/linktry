import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Twitch.module.css';

/**
 * The logo bounces around an old television, like the DVD screensaver: its color drifts along the way
 * and only jumps when it lands right in a corner.
 */
export function Twitch({ site }: RoomProps) {
	return (
		<>
			<div className={styles.set} aria-hidden="true">
				<svg className={styles.antenna} viewBox="0 0 90 50">
					<path d="M45 50 14 6M45 50 76 6" stroke="#1b1626" strokeWidth="5" strokeLinecap="round" />
					<circle cx="14" cy="6" r="6" fill="#1b1626" />
					<circle cx="76" cy="6" r="6" fill="#1b1626" />
				</svg>
				<div data-screen className={styles.screen}>
					<div className={`loop ${styles.across}`}>
						<div data-logo className={`loop ${styles.down}`}>
							<div data-paint className={`loop ${styles.paint}`} />
						</div>
					</div>
				</div>
			</div>
			<Caption
				title="Twitch"
				mark={<Brand id="twitch" badge />}
				text="Will it hit the corner? Worth staying for."
				href={getLink(site, 'twitch').url}
			/>
		</>
	);
}
