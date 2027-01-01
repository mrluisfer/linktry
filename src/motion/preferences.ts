import { useSyncExternalStore } from 'react';
import { MOTION_KEY, SOUND_KEY, THEME_KEY, VOLUME_KEY } from '@/lib/boot-script.ts';
import type { Loudness } from '@/ui/Volume.tsx';
import { arcAt, hourAsked, skyFor, type Theme } from '@/lib/sky.ts';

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

/** How much of its way across the sky the light has done, from 0 to 1: see arcAt(). */
export const readArc = () =>
	Number(document.documentElement.style.getPropertyValue('--arc') || 0.5);

function hourNow(): number {
	const now = new Date();
	const asked = process.env.NODE_ENV === 'production' ? undefined : hourAsked(location.search);
	return asked ?? now.getHours() + now.getMinutes() / 60;
}

/** One light fades into the other. The graphics card does it, so not even a slow phone stumbles. */
function fade(paint: () => void) {
	const calm = !isMotionRunning() || matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (calm || !('startViewTransition' in document)) paint();
	// A hidden tab, or a second change on its heels, skips the fade: the sky changes all the same.
	else document.startViewTransition(paint).ready.catch(() => {});
}

/**
 * Keeps the light right while the page stays open: a new choice, a minute more, a device that goes dark. In a
 * minute the disc moves less than two pixels, so it only takes a fade to change of sky or of side.
 */
export function followSky(): () => void {
	const root = document.documentElement;
	const dark = matchMedia('(prefers-color-scheme: dark)');
	let shown = root.dataset.sky;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const look = () => {
		const hour = hourNow();
		const sky = skyFor(theme.read(), hour, dark.matches);
		const arc = arcAt(hour);
		const move = () => root.style.setProperty('--arc', String(arc));
		const crosses = arc < 0.5 !== readArc() < 0.5 && scrollY < innerHeight;
		if (sky !== shown)
			fade(() => {
				root.dataset.sky = sky;
				move();
			});
		else if (crosses) fade(move);
		else move();
		shown = sky;
		clearTimeout(timer);
		timer = setTimeout(look, 60_000 - (Date.now() % 60_000) + 50);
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
