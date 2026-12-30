import type { gsap } from 'gsap';
import { isMotionRunning, onMotionChange } from './preferences.ts';

type Gsap = typeof gsap;

export interface SceneContext {
	gsap: Gsap;
	/** The visitor asked their system for less motion. */
	reduced: boolean;
	/** An animation without end: it only advances while the scene is active. */
	loop(animation: gsap.core.Animation): void;
	/** Runs on every frame while the scene is active. `dt` counts frames of 1/60 s, up to 3. */
	onFrame(fn: (dt: number) => void): void;
}

/** The life of one room. It may return a function that undoes what GSAP does not know about. */
export type Scene = (root: HTMLElement, context: SceneContext) => void | (() => void);
export type SceneLoader = () => Promise<{ default: Scene }>;

type Player = { setActive(active: boolean): void; stop(): void };
type Host = { arrive(): void; see(visible: boolean): void };

const FRAME = 1000 / 60;

function play(gsap: Gsap, root: HTMLElement, scene: Scene): Player {
	const loops: gsap.core.Animation[] = [];
	const frames: ((dt: number) => void)[] = [];
	let active = false;
	let undo: void | (() => void);

	const tick = (_time: number, delta: number) => {
		const dt = Math.min(delta / FRAME, 3);
		for (const frame of frames) frame(dt);
	};
	const context = gsap.context(() => {
		undo = scene(root, {
			gsap,
			reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
			loop: (animation) => loops.push(animation.paused(!active)),
			onFrame: (frame) => frames.push(frame)
		});
	}, root);

	return {
		setActive(next) {
			if (next === active) return;
			active = next;
			for (const animation of loops) animation.paused(!active);
			if (frames.length === 0) return;
			if (active) gsap.ticker.add(tick);
			else gsap.ticker.remove(tick);
		},
		stop() {
			undo?.();
			gsap.ticker.remove(tick);
			context.revert();
		}
	};
}

const hosts = new WeakMap<Element, Host>();
let watchers: { near: IntersectionObserver; seen: IntersectionObserver } | undefined;

/** Every scene shares two observers: one tells that a room is a window away, one that it shows. */
function watch() {
	watchers ??= {
		near: new IntersectionObserver(
			(entries) => {
				for (const { isIntersecting, target } of entries) {
					if (isIntersecting) hosts.get(target)?.arrive();
				}
			},
			{ rootMargin: '100% 0px' }
		),
		seen: new IntersectionObserver((entries) => {
			for (const { isIntersecting, target } of entries) hosts.get(target)?.see(isIntersecting);
		})
	};
	return watchers;
}

/**
 * Gives life to an element. It is active while it shows, the tab is in front and motion is not
 * paused; `data-active` says so to the CSS loops. Returns how to leave it as it was.
 */
export function hostScene(root: HTMLElement, load?: SceneLoader): () => void {
	const { near, seen } = watch();
	let visible = false;
	let gone = false;
	let player: Player | undefined;

	const sync = () => {
		const active = visible && !document.hidden && isMotionRunning();
		root.toggleAttribute('data-active', active);
		player?.setActive(active);
	};

	hosts.set(root, {
		see(next) {
			visible = next;
			sync();
		},
		async arrive() {
			near.unobserve(root);
			if (!load) return;
			const parts = await Promise.all([import('gsap'), load()]).catch(() => null);
			// Without a connection the room stays as the server drew it: complete, just still.
			if (!parts || gone) return;
			player = play(parts[0].gsap, root, parts[1].default);
			sync();
		}
	});
	near.observe(root);
	seen.observe(root);
	document.addEventListener('visibilitychange', sync);
	const forget = onMotionChange(sync);

	return () => {
		gone = true;
		near.unobserve(root);
		seen.unobserve(root);
		hosts.delete(root);
		document.removeEventListener('visibilitychange', sync);
		forget();
		player?.stop();
		root.removeAttribute('data-active');
	};
}
