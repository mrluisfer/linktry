import type { Scene, SceneContext } from '@/motion/scene.ts';

/** How far the picture of a project goes after the mouse: degrees and pixels, at the very edge. */
const REACH = { rotationY: 7, rotationX: -5.5, x: 12, y: 8 };

/** The can that is already open is nearer than the picture, so it goes further. */
const NEAR = { x: 18, y: 8, rotation: 3 };

/** Moves a project after the mouse, gently. Its tweens are always the same ones, whatever the mouse does. */
function follower(gsap: SceneContext['gsap'], panel: HTMLElement) {
	const frame = panel.querySelector('[data-frame]');
	const drink = panel.querySelector('[data-drink]');
	gsap.set(frame, { transformPerspective: 900 });
	const to = (el: Element | null, property: string) =>
		gsap.quickTo(el, property, { duration: 0.8, ease: 'power3' });
	const [turn, nod, across, down] = ['rotationY', 'rotationX', 'x', 'y'].map((p) => to(frame, p));
	const [slide, lift, tilt] = ['x', 'y', 'rotation'].map((p) => to(drink, p));
	return (x: number, y: number) => {
		turn!(x * REACH.rotationY);
		nod!(y * REACH.rotationX);
		across!(x * REACH.x);
		down!(y * REACH.y);
		slide!(x * NEAR.x);
		lift!(y * NEAR.y);
		tilt!(x * NEAR.rotation);
	};
}

/**
 * The can you pick falls behind the glass, rolls into the tray and the whole machine rattles, while
 * another one takes its place. The one that was in the tray goes out by the floor of the room. The glass and the project next door follow the mouse.
 */
const vending: Scene = (root, { gsap, reduced }) => {
	// All of it is an extra: whoever asked for less motion gets the project, and that is it.
	if (reduced) return;
	const [machine, tray, flap, shine, projects] = [
		'machine',
		'tray',
		'flap',
		'shine',
		'projects'
	].map((name) => root.querySelector<HTMLElement>(`[data-${name}]`)!) as [
		HTMLElement,
		HTMLElement,
		HTMLElement,
		HTMLElement,
		HTMLElement
	];
	const followers = new Map<HTMLElement, ReturnType<typeof follower>>();
	const slide = gsap.quickTo(shine, 'x', { duration: 0.9, ease: 'power3' });
	const listening = new AbortController();
	const { signal } = listening;
	let drop: gsap.core.Timeline | undefined;
	let latest: EventTarget | null = null;

	const onCan = ({ target }: Event) => {
		// In development React introduces every element twice, and a can only falls once.
		if (target === latest) return;
		latest = target;
		// Whoever changes their mind halfway does not wait: the one before is already down.
		drop?.progress(1);
		const can = target as SVGSVGElement;
		const gone = tray.querySelector('[data-gone]');
		const stock = root.querySelector<HTMLElement>(`[data-slot="${can.dataset.can}"] [data-stock]`)!;
		const depth = tray.getBoundingClientRect().top - stock.getBoundingClientRect().top;
		const side = gsap.utils.random([-1, 1]);
		gsap.set(can, { y: -100 });
		drop = gsap
			.timeline()
			// It goes over the edge of its shelf, in front of the others, and straight down.
			.set(stock, { zIndex: 1 })
			.to(stock, { y: depth, rotation: side * 10, duration: 0.42, ease: 'power2.in' })
			.addLabel('down')
			.fromTo(
				can,
				{ y: -100, x: side * -26, rotation: 0 },
				{ y: 6, duration: 0.62, ease: 'bounce.out' },
				'down'
			)
			.to(can, { x: 0, rotation: side * 84, duration: 0.75, ease: 'power2.out' }, 'down')
			.fromTo(
				flap,
				{ rotationX: 0 },
				{ rotationX: -58, duration: 0.12, ease: 'power2.out' },
				'down+=0.05'
			)
			.to(flap, { rotationX: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
			.fromTo(
				machine,
				{ x: 0 },
				{ x: 4, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' },
				'down+=0.18'
			)
			// The next one drops onto the shelf from above. Until then nobody sees it.
			.set(stock, { y: -30, rotation: 0, opacity: 0, zIndex: 'auto' }, 'down')
			.to(stock, { opacity: 1, duration: 0.18, ease: 'none' }, 'down+=0.2')
			.to(stock, { y: 0, duration: 0.24, ease: 'power2.in' }, 'down+=0.2')
			.set(stock, { clearProps: 'all' });
		// Meanwhile the one before goes on rolling, as it was, and falls out by the floor of the room.
		if (!gone) return;
		gsap.set(gone, { visibility: 'visible' });
		drop
			.to(gone, { y: 120, rotation: `+=${side * 50}`, duration: 0.34, ease: 'power2.in' }, 0)
			.set(gone, { visibility: 'hidden' }, 0.34);
	};

	/** Where the mouse is over an element, from -1 to 1 on each side. */
	const over = (el: HTMLElement, { clientX, clientY }: PointerEvent) => {
		const { left, top, width, height } = el.getBoundingClientRect();
		return [((clientX - left) / width) * 2 - 1, ((clientY - top) / height) * 2 - 1] as const;
	};
	const onMove = (event: PointerEvent) => {
		// A finger is here to scroll or to press, not to point.
		if (event.pointerType === 'touch') return;
		slide(over(machine, event)[0] * -16);
		const panel = projects.querySelector<HTMLElement>('[data-project][data-shown]');
		if (!panel || !projects.contains(event.target as Node)) return;
		if (!followers.has(panel)) followers.set(panel, follower(gsap, panel));
		followers.get(panel)!(...over(projects, event));
	};
	const onLeave = () => {
		for (const follow of followers.values()) follow(0, 0);
	};

	root.addEventListener('can', onCan, { signal });
	root.addEventListener('pointermove', onMove, { signal, passive: true });
	projects.addEventListener('pointerleave', onLeave, { signal });
	return () => {
		listening.abort();
		gsap.killTweensOf([shine, ...root.querySelectorAll('[data-frame], [data-drink]')]);
	};
};

export default vending;
