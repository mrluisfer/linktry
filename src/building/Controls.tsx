'use client';

import { buzz } from '@/lib/haptics.ts';
import { useMotion, useSky } from '@/motion/preferences.ts';

export function SkyButton({ className }: { className?: string }) {
	const [sky, setSky] = useSky();
	return (
		<button
			type="button"
			className={className}
			aria-label="Switch day and night"
			onClick={() => {
				buzz(10);
				setSky(sky === 'night' ? 'day' : 'night');
			}}
		>
			<svg width="20" height="20" viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
				{sky === 'night' ? (
					<>
						<circle r="4.6" />
						<path
							d="M0-8.2v-1.6M0 8.2v1.6M8.2 0h1.6M-8.2 0h-1.6M5.8-5.8l1.1-1.1M-5.8 5.8l-1.1 1.1M5.8 5.8l1.1 1.1M-5.8-5.8l-1.1-1.1"
							stroke="currentColor"
							strokeWidth="2.4"
							strokeLinecap="round"
						/>
					</>
				) : (
					<path d="M2.6-9A9 9 0 1 0 9 2.6 7.4 7.4 0 0 1 2.6-9Z" />
				)}
			</svg>
		</button>
	);
}

export function MotionButton({ className }: { className?: string }) {
	const [motion, setMotion] = useMotion();
	const paused = motion === 'paused';
	return (
		<button
			type="button"
			className={className}
			aria-label={paused ? 'Resume motion' : 'Pause motion'}
			onClick={() => {
				buzz(10);
				setMotion(paused ? 'running' : 'paused');
			}}
		>
			<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
				<path d={paused ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z'} />
			</svg>
		</button>
	);
}
