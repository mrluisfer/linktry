import { useSyncExternalStore } from 'react';
import { MOTION_KEY, SKY_KEY } from '@/lib/boot-script.ts';
import type { Sky } from '@/lib/sky.ts';

export type Motion = 'running' | 'paused';

/** A choice that lives in an attribute of <html>, so CSS, React and the scenes all read the same. */
function preference<T extends string>(attribute: string, key: string) {
	const listeners = new Set<() => void>();
	return {
		read: () => document.documentElement.dataset[attribute] as T,
		write(next: T) {
			document.documentElement.dataset[attribute] = next;
			try {
				localStorage.setItem(key, next);
			} catch {
				// Storage is blocked: the choice lasts until the page closes.
			}
			for (const listener of listeners) listener();
		},
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}

const sky = preference<Sky>('sky', SKY_KEY);
const motion = preference<Motion>('motion', MOTION_KEY);

export function useSky(): [Sky, (next: Sky) => void] {
	return [useSyncExternalStore(sky.subscribe, sky.read, () => 'day'), sky.write];
}

export function useMotion(): [Motion, (next: Motion) => void] {
	return [useSyncExternalStore(motion.subscribe, motion.read, () => 'running'), motion.write];
}

/** For the scenes, which run outside React. */
export const onMotionChange = motion.subscribe;
export const isMotionRunning = () => motion.read() !== 'paused';
