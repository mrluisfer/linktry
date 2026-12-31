'use client';

import { buzz } from '@/lib/haptics.ts';
import { useMotion } from '@/motion/preferences.ts';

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
