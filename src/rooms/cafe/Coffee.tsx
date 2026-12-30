import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import styles from './Coffee.module.css';
import { CopyEmail } from './CopyEmail.tsx';

const GLASS = 'M58 78h92c26 26 32 62 20 98-3 10-10 14-20 14H58c-10 0-17-4-20-14-12-36-6-72 20-98Z';

export function Coffee({ site }: RoomProps) {
	return (
		<>
			<svg className={styles.pot} viewBox="0 0 220 220" aria-hidden="true">
				<clipPath id="pot-glass">
					<path d={GLASS} />
				</clipPath>
				<g fill="none" stroke="#fff1d9" strokeWidth="6" strokeLinecap="round">
					{[84, 106, 128].map((x) => (
						<path key={x} className={`loop ${styles.steam}`} d={`M${x} 52c-12-14 12-22 0-36`} />
					))}
				</g>
				<path
					d="M158 72c50-14 62 60 14 78"
					fill="none"
					stroke="#ff5c39"
					strokeWidth="16"
					strokeLinecap="round"
				/>
				<g clipPath="url(#pot-glass)">
					<path fill="#fff" fillOpacity=".25" d="M0 60h220v140H0Z" />
					<path
						className={`loop ${styles.coffee}`}
						fill="#6b3219"
						d="M-10 122q22-12 44 0t44 0 44 0 44 0 44 0 44 0v90H-10Z"
					/>
					<path
						d="M52 96c-10 14-12 30-10 44"
						fill="none"
						stroke="#fff"
						strokeWidth="8"
						strokeLinecap="round"
						opacity=".8"
					/>
				</g>
				<path d={GLASS} fill="none" stroke="#fff1d9" strokeWidth="7" />
				<path d="M42 72h122" stroke="#ff5c39" strokeWidth="16" strokeLinecap="round" />
			</svg>
			<Caption title={"Coffee's on.\nCome say hi."}>
				<Go href={`mailto:${site.email}`} tone="mustard">
					Email me
				</Go>
				<CopyEmail email={site.email} />
			</Caption>
		</>
	);
}
