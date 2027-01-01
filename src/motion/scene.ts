import type { gsap } from 'gsap';
import { whenNear } from './near.ts';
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
	/** Runs every so many milliseconds while the scene is active. It is for waiting: frames would keep the page awake. */
	every(ms: number, fn: () => void): void;
	/** Tells when the scene starts being active, and when it stops. */
	onActive(fn: (active: boolean) => void): void;
}

/** The life of one room. It may return a function that undoes what GSAP does not know about. */
export type Scene = (root: HTMLElement, context: SceneContext) => void | (() => void);
export type SceneLoader = () => Promise<{ default: Scene }>;

type Player = { setActive(active: boolean): void; stop(): void };

const FRAME = 1000 / 60;

function play(gsap: Gsap, root: HTMLElement, scene: Scene): Player {
	const loops: gsap.core.Animation[] = [];
	const frames: ((dt: number) => void)[] = [];
	const clocks: [fn: () => void, ms: number][] = [];
	let ticking: ReturnType<typeof setInterval>[] = [];
	const listeners: ((active: boolean) => void)[] = [];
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
			onFrame: (frame) => frames.push(frame),
			every: (ms, fn) => clocks.push([fn, ms]),
			onActive: (listener) => listeners.push(listener)
		});
	}, root);

	return {
		setActive(next) {
			if (next === active) return;
			active = next;
			for (const animation of loops) animation.paused(!active);
			for (const listener of listeners) listener(active);
			for (const clock of ticking) clearInterval(clock);
			ticking = active ? clocks.map(([fn, ms]) => setInterval(fn, ms)) : [];
			if (frames.length === 0) return;
			if (active) gsap.ticker.add(tick);
			else gsap.ticker.remove(tick);
		},
		stop() {
			undo?.();
			for (const clock of ticking) clearInterval(clock);
			gsap.ticker.remove(tick);
			context.revert();
		}
	};
}

const seers = new WeakMap<Element, (visible: boolean) => void>();
let watcher: IntersectionObserver | undefined;

/**
 * Gives life to an element. It is active while it shows, the tab is in front and motion is not
 * paused; `data-active` says so to the CSS loops, and `data-away` that nobody sees them. `data-seen` stays
 * from the first time it shows, for what only happens then. Returns how to leave the rest as it was.
 */
export function hostScene(root: HTMLElement, load?: SceneLoader): () => void {
	let visible = false;
	let gone = false;
	let player: Player | undefined;

	const sync = () => {
		const active = visible && !document.hidden && isMotionRunning();
		root.toggleAttribute('data-active', active);
		root.toggleAttribute('data-away', !visible);
		if (visible) root.setAttribute('data-seen', '');
		player?.setActive(active);
	};

	const prepare = async (load: SceneLoader) => {
		await whenNear(root);
		if (gone) return;
		const parts = await Promise.all([import('gsap'), load()]).catch(() => null);
		// Without a connection the room stays as the server drew it: complete, just still.
		if (!parts || gone) return;
		player = play(parts[0].gsap, root, parts[1].default);
		sync();
	};

	// A sliver at the edge does not count: a floor link leaves one of the floor above.
	watcher ??= new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) seers.get(target)?.(isIntersecting);
		},
		{ rootMargin: '-16px 0px' }
	);
	seers.set(root, (next) => {
		visible = next;
		sync();
	});
	watcher.observe(root);
	document.addEventListener('visibilitychange', sync);
	const forget = onMotionChange(sync);
	if (load) void prepare(load);

	return () => {
		gone = true;
		watcher?.unobserve(root);
		seers.delete(root);
		document.removeEventListener('visibilitychange', sync);
		forget();
		player?.stop();
		root.removeAttribute('data-active');
		root.removeAttribute('data-away');
	};
}
