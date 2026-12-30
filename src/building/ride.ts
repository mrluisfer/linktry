import { useSyncExternalStore } from 'react';
import type { FloorId } from '@content/schema.ts';

export type Stop = 'rf' | FloorId;
export type Ride = { stop: Stop; moving: boolean; direction: 'up' | 'down' | null };

/** The cabin rides at this height of the window. `--cabin-line` in globals.css says the same. */
const LINE = 360;
const STOPPED_AFTER = 220;

/** Index of the floor in front of the cabin, given the top of every floor in the window. */
export function currentStop(tops: number[], viewport: number, atBottom: boolean): number {
	if (atBottom) return tops.length - 1;
	const line = Math.min(viewport / 2, LINE);
	return Math.max(
		0,
		tops.findLastIndex((top) => top < line)
	);
}

const AT_THE_ROOF: Ride = { stop: 'rf', moving: false, direction: null };

let ride = AT_THE_ROOF;
let lastY = 0;
let frame = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function measure(moving: boolean) {
	const floors = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
	const index = currentStop(
		floors.map((floor) => floor.getBoundingClientRect().top),
		innerHeight,
		scrollY + innerHeight >= document.documentElement.scrollHeight - 2
	);
	const stop = (floors[index]?.dataset.stop ?? 'rf') as Stop;
	const direction = !moving ? null : scrollY < lastY ? 'up' : 'down';
	lastY = scrollY;
	if (ride.stop === stop && ride.moving === moving && ride.direction === direction) return;
	ride = { stop, moving, direction };
	for (const listener of listeners) listener();
}

function onScroll() {
	frame ||= requestAnimationFrame(() => {
		frame = 0;
		if (scrollY === lastY) return;
		measure(true);
		clearTimeout(timer);
		timer = setTimeout(() => measure(false), STOPPED_AFTER);
	});
}

const onResize = () => measure(ride.moving);

function subscribe(listener: () => void) {
	if (listeners.size === 0) {
		lastY = scrollY;
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onResize);
		measure(false);
	}
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
		if (listeners.size > 0) return;
		removeEventListener('scroll', onScroll);
		removeEventListener('resize', onResize);
		cancelAnimationFrame(frame);
		clearTimeout(timer);
		frame = 0;
	};
}

/** Where the elevator is. Every component that asks shares one scroll listener. */
export function useRide(): Ride {
	return useSyncExternalStore(
		subscribe,
		() => ride,
		() => AT_THE_ROOF
	);
}
