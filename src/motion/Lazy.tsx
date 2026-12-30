'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { whenNear } from './near.ts';

/** Wraps what answers to gestures. The engine downloads when its room is one window away. */
export function Lazy({ children }: { children: ReactNode }) {
	const mark = useRef<HTMLSpanElement>(null);
	const features = useCallback(async () => {
		await whenNear(mark.current!.parentElement!);
		return (await import('./features.ts')).default;
	}, []);
	return (
		<>
			<span ref={mark} hidden />
			<LazyMotion features={features} strict>
				<MotionConfig reducedMotion="user">{children}</MotionConfig>
			</LazyMotion>
		</>
	);
}
