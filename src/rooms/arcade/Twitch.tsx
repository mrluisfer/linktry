import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Twitch.module.css';

const LOGO =
	'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z';

/** The logo bounces around an old television, like the DVD screensaver. */
export function Twitch({ site }: RoomProps) {
	return (
		<>
			<div className={styles.set} aria-hidden="true">
				<svg className={styles.antenna} viewBox="0 0 90 50">
					<path d="M45 50 14 6M45 50 76 6" stroke="#1b1626" strokeWidth="5" strokeLinecap="round" />
					<circle cx="14" cy="6" r="6" fill="#1b1626" />
					<circle cx="76" cy="6" r="6" fill="#1b1626" />
				</svg>
				<div className={styles.screen}>
					<div className={`loop ${styles.across}`}>
						<svg className={`loop ${styles.down}`} viewBox="0 0 24 24">
							<path fill="var(--pink)" d={LOGO} />
							<path fill="var(--lime)" d={LOGO} className={`loop ${styles.lime}`} />
						</svg>
					</div>
				</div>
			</div>
			<Caption
				title="Twitch"
				text="Will it hit the corner? Worth staying for."
				href={getLink(site, 'twitch').url}
			/>
		</>
	);
}
