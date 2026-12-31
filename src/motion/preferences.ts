import { useSyncExternalStore } from 'react';
import { MOTION_KEY, SOUND_KEY, THEME_KEY, VOLUME_KEY } from '@/lib/boot-script.ts';
import type { Loudness } from '@/ui/Volume.tsx';
import { skyFor, untilNextSky, type Sky, type Theme } from '@/lib/sky.ts';

export type Motion = 'running' | 'paused';
export type Sound = 'on' | 'off';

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

const theme = preference<Theme>('theme', THEME_KEY);
const motion = preference<Motion>('motion', MOTION_KEY);
const sound = preference<Sound>('sound', SOUND_KEY);
const volume = preference<string>('volume', VOLUME_KEY);

export function useTheme(): [Theme, (next: Theme) => void] {
	return [useSyncExternalStore(theme.subscribe, theme.read, () => 'auto'), theme.write];
}

/** One sky fades into the other. The graphics card does it, so not even a slow phone stumbles. */
function changeSky(next: Sky) {
	const paint = () => {
		document.documentElement.dataset.sky = next;
	};
	const calm = !isMotionRunning() || matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (calm || !('startViewTransition' in document)) paint();
	// A hidden tab, or a second change on its heels, skips the fade: the sky changes all the same.
	else document.startViewTransition(paint).ready.catch(() => {});
}

/** Keeps the sky right while the page stays open: a new choice, a sunset, a device that goes dark. */
export function followSky(): () => void {
	const dark = matchMedia('(prefers-color-scheme: dark)');
	let shown = document.documentElement.dataset.sky;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const look = () => {
		const now = new Date();
		const next = skyFor(theme.read(), now.getHours(), dark.matches);
		if (next !== shown) changeSky(next);
		shown = next;
		clearTimeout(timer);
		timer = setTimeout(look, untilNextSky(now) + 1000);
	};
	look();
	const forget = theme.subscribe(look);
	dark.addEventListener('change', look);
	// A laptop that slept through the sunset wakes up here.
	document.addEventListener('visibilitychange', look);
	return () => {
		clearTimeout(timer);
		forget();
		dark.removeEventListener('change', look);
		document.removeEventListener('visibilitychange', look);
	};
}

export function useMotion(): [Motion, (next: Motion) => void] {
	return [useSyncExternalStore(motion.subscribe, motion.read, () => 'running'), motion.write];
}

/** How loud the building plays what the visitor starts. */
export function useLoudness(): [Loudness, (next: Loudness) => void] {
	const muted = useSyncExternalStore(sound.subscribe, sound.read, () => 'on') === 'off';
	const level = useSyncExternalStore(volume.subscribe, volume.read, () => '100');
	return [
		{ muted, volume: Number(level) },
		(next) => {
			volume.write(String(next.volume));
			sound.write(next.muted ? 'off' : 'on');
		}
	];
}

/** For the scenes, which run outside React. */
export const onMotionChange = motion.subscribe;
export const isMotionRunning = () => motion.read() !== 'paused';
/** Every change of loudness ends in this one. */
export const onSoundChange = sound.subscribe;
/** From 0 to 1, as the ear hears it: half way up sounds like half. */
export const readGain = () => (sound.read() === 'off' ? 0 : (Number(volume.read()) / 100) ** 2);
