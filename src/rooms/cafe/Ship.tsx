import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Ship.module.css';

export function Ship({ site }: RoomProps) {
	return (
		<>
			<div className={`loop ${styles.route}`} aria-hidden="true">
				<svg className={`loop ${styles.boat}`} viewBox="0 0 150 130">
					<path fill="#fff1d9" d="M70 8v78H18Z" />
					<path fill="#ffc13d" d="M80 20v66h44Z" />
					<path d="M75 4v92" stroke="#1b1626" strokeWidth="6" strokeLinecap="round" />
					<path fill="#1b1626" d="M6 94h138c-6 22-18 34-34 34H40C24 128 12 116 6 94Z" />
				</svg>
			</div>
			<svg
				className={styles.sea}
				viewBox="0 0 400 160"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<path
					className={`loop ${styles.back}`}
					fill="#1f8a7d"
					d="M-240 40q30-22 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0v140h-720Z"
				/>
				<path
					className={`loop ${styles.front}`}
					fill="#14665c"
					d="M-240 80q30-20 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0v140h-720Z"
				/>
			</svg>
			<Caption top small title={site.quote} />
		</>
	);
}
