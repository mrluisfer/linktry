import { useSyncExternalStore } from 'react';
import type { FloorId } from '@content/schema.ts';

export type Stop = 'rf' | FloorId;

/** A floor is the current one when its top goes above this height of the window. */
const LINE = 360;

/** Index of the floor being read, given the top of every floor in the window. */
export function currentStop(tops: number[], viewport: number, atBottom: boolean): number {
	if (atBottom) return tops.length - 1;
	const line = Math.min(viewport / 2, LINE);
	return Math.max(
		0,
		tops.findLastIndex((top) => top < line)
	);
}

let stop: Stop = 'rf';

function subscribe(listener: () => void) {
	let frame = 0;
	const measure = () => {
		frame = 0;
		const floors = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
		const index = currentStop(
			floors.map((floor) => floor.getBoundingClientRect().top),
			innerHeight,
			scrollY + innerHeight >= document.documentElement.scrollHeight - 2
		);
		stop = (floors[index]?.dataset.stop ?? 'rf') as Stop;
		listener(); // React ignores it when the floor is the same.
	};
	const onMove = () => {
		frame ||= requestAnimationFrame(measure);
	};
	addEventListener('scroll', onMove, { passive: true });
	addEventListener('resize', onMove);
	onMove();
	return () => {
		removeEventListener('scroll', onMove);
		removeEventListener('resize', onMove);
		cancelAnimationFrame(frame);
	};
}

/** The floor in front of the visitor. */
export function useCurrentStop(): Stop {
	return useSyncExternalStore(
		subscribe,
		() => stop,
		() => 'rf'
	);
}
