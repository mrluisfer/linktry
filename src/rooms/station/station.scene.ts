import type { Scene } from '@/motion/scene.ts';
import { advance, landing, nearest, sway, type Ride } from './ride.ts';

/** Without news from the scroll for this long, the train has stopped (ms). */
const REST = 140;
/** Up to these pixels it was a click, not a pull. */
const TOUCH = 5;
/** A hand that has been still for this long lets the train go without a push (ms). */
const RESTED = 80;
/** One notch of a wheel is a wagon, and this much of a finer one (px). */
const NOTCH = 60;
const LINE = 33;
const FRAME = 1000 / 60;
/** More than this in a frame is not a trip but a jump, as the one of the focus (px). */
const JUMP = 120;

/** How long it waits at each wagon before going on by itself, in frames. */
const STAY = 5 * 60;
/** After a visitor moves it, it is theirs for a good while. */
const THEIRS = 14 * 60;
/** With the mouse or the focus on it, it looks again after this. */
const AGAIN = 2 * 60;
/** The platform stays empty for a moment between one train and the next. */
const EMPTY = 1.4 * 60;
/** What joins a car to the next one comes out of it by this much (px). */
const BELLOWS = 14;

/**
 * The map brings the wagon you ask for, and so do the wheel with Shift and the mouse that pulls the train.
 * A finger scrolls it without any help. The board and the map follow whichever wagon is in the middle.
 *
 * Left alone, it shows its wagons one by one, leaves by the left and another one comes in by the right. As
 * with the clouds, each wagon goes out of the page as soon as all of it is out of sight. Both trips are in
 * Train.module.css: a train that waited for this file to come in would already be in sight, and would have
 * to go away to come back.
 */
const station: Scene = (root, { reduced, onActive, onFrame }) => {
	const track = root.querySelector<HTMLElement>('[data-train]')!;
	const train = track.firstElementChild as HTMLElement;
	const cars = [...train.children] as HTMLElement[];
	const wagons = [...track.querySelectorAll<HTMLAnchorElement>('a')];
	const bodies = track.querySelectorAll<HTMLElement>('[data-body]');
	const stops = wagons.map((wagon) => root.querySelector(`[data-stop-of="${wagon.id}"]`)!);
	const lines = [
		...root.querySelector('[data-led]')!.children,
		root.querySelector('[data-led-ja]')!
	];
	const listening = new AbortController();
	const { signal } = listening;
	let at = 0;
	let active = false;

	const isGoing = () => track.hasAttribute('data-going');
	const isGone = () => track.hasAttribute('data-gone');
	const read = (part: string) => wagons[at]!.querySelector(`[data-${part}]`)!.textContent;
	/** The three lines of the board, and the first one in Japanese. */
	const announce = () => {
		const news = isGoing()
			? ['Now departing', 'See you!', 'Stand behind the line', '発車します']
			: isGone()
				? ['Next train', 'In a moment', 'Stand behind the line', '次の電車']
				: track.hasAttribute('data-arriving')
					? ['Now arriving', read('name'), 'Stand behind the line', 'まもなく到着']
					: ['Now boarding', read('name'), read('handle'), '停車中'];
		lines.forEach((line, i) => (line.textContent = news[i]!));
	};
	const leave = () => {
		wagons[at]!.removeAttribute('data-at');
		stops[at]!.removeAttribute('aria-current');
	};

	const stopAt = (wagon: number) => {
		leave();
		at = wagon;
		wagons[at]!.dataset.at = '';
		stops[at]!.setAttribute('aria-current', 'true');
		announce();
	};

	// A line down the middle of the platform: the wagon that touches it is the one that is here.
	const middle = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries)
				if (isIntersecting) stopAt(wagons.indexOf(target as HTMLAnchorElement));
		},
		{ root: track, rootMargin: '0px -50%' }
	);
	for (const wagon of wagons) middle.observe(wagon);

	/* ---------- the trip ---------- */

	let ride: Ride = { at: 0, speed: 0 };
	let goal: number | undefined;
	let hand: { x: number; time: number; pulling: boolean } | undefined;
	let resting: ReturnType<typeof setTimeout> | undefined;

	/** Where the track is with each wagon in the middle. */
	const places = () => {
		const end = track.scrollWidth - track.clientWidth;
		return wagons.map(({ offsetLeft, offsetWidth }) =>
			Math.max(0, Math.min(end, offsetLeft + (offsetWidth - track.clientWidth) / 2))
		);
	};
	const move = (to: number) => {
		ride.at = Math.max(0, Math.min(track.scrollWidth - track.clientWidth, to));
		track.scrollLeft = ride.at;
	};
	/** Takes the train from the browser, which would stop it at a wagon on every frame. */
	const drive = () => {
		if (track.hasAttribute('data-driven')) return;
		track.dataset.driven = '';
		ride = { at: track.scrollLeft, speed: 0 };
	};
	const giveBack = () => {
		goal = undefined;
		ride.speed = 0;
		track.removeAttribute('data-driven');
	};
	const goTo = (stop: number) => {
		drive();
		goal = places()[stop]!;
		if (active && !reduced) return;
		move(goal);
		giveBack();
	};
	const rest = () => {
		if (hand || goal !== undefined) return;
		// Someone stopped it halfway: it goes on to the closest wagon.
		if (track.hasAttribute('data-driven')) goTo(nearest(places(), track.scrollLeft));
		else track.removeAttribute('data-moving');
	};
	const restSoon = () => {
		clearTimeout(resting);
		resting = setTimeout(rest, REST);
	};
	track.addEventListener(
		'scroll',
		() => {
			track.dataset.moving = '';
			restSoon();
		},
		{ signal, passive: true }
	);

	/* ---------- by itself ---------- */

	let patience = STAY;
	let out: HTMLElement[] = [];
	let room = 0;

	/** Its doors do not close on someone who is about to go in. */
	const isWanted = () =>
		!!hand ||
		!!root.querySelector(':focus-visible') ||
		(matchMedia('(hover: hover)').matches && track.matches(':hover'));

	const depart = () => {
		leave();
		track.dataset.going = '';
		track.dataset.moving = '';
		announce();
	};
	/** What is already out of sight goes away, and leaves its room so that the others do not move. */
	const dropCars = () => {
		const edge = root.getBoundingClientRect().left - BELLOWS;
		while (out.length < cars.length) {
			const car = cars[out.length]!;
			const next = cars[out.length + 1];
			if (car.getBoundingClientRect().right > edge) return;
			if (next) room += next.offsetLeft - car.offsetLeft;
			train.style.paddingLeft = `calc(var(--nose) + ${room}px)`;
			car.remove();
			out.push(car);
		}
	};
	/** A whole train again, at its first wagon. Without `data-gone` it comes in as the first one did. */
	const comeBack = () => {
		train.prepend(...out);
		out = [];
		room = 0;
		train.style.removeProperty('padding-left');
		for (const state of ['going', 'gone', 'moving']) track.removeAttribute(`data-${state}`);
		giveBack();
		track.scrollTo({ left: 0, behavior: 'instant' });
		patience = STAY;
		stopAt(0);
		onArrival();
	};
	const runByItself = (dt: number) => {
		if (isGoing()) return dropCars();
		if (track.hasAttribute('data-moving') || track.hasAttribute('data-arriving')) return;
		patience -= dt;
		if (patience > 0) return;
		if (isGone()) return comeBack();
		if (isWanted()) {
			patience = AGAIN;
			return;
		}
		patience = STAY;
		if (at < wagons.length - 1) goTo(at + 1);
		else depart();
	};
	/** Someone wants the train now: the one that was leaving stays. */
	const call = () => {
		patience = THEIRS;
		if (isGoing() || isGone()) comeBack();
		stopNow();
	};

	/* ---------- each frame ---------- */

	/** How far the train is from where it would be parked, whether it scrolls, comes in or leaves. */
	const place = () => track.scrollLeft - track.getBoundingClientRect().left;
	let last = place();
	let speed: number | undefined;
	let body = { lean: 0, turn: 0 };
	let parked = false;

	/** Each one by itself: a property on the train for all of them would be a new style for all that it carries. */
	const tilt = (angle: number) =>
		bodies.forEach(({ style }, i) => {
			// The cab at the end looks back, and leans the same way as the others.
			const way = i === bodies.length - 1 ? -1 : 1;
			style.transform = angle ? `skewX(${(angle * way).toFixed(3)}deg)` : '';
		});
	const isStill = () =>
		!['moving', 'arriving', 'going'].some((state) => track.hasAttribute(`data-${state}`)) &&
		body.lean === 0 &&
		body.turn === 0;

	const lean = (dt: number) => {
		// Parked, there is nothing to measure.
		const was = parked;
		parked = isStill();
		if (parked) return;
		if (was) {
			last = place();
			speed = 0;
			return;
		}
		const now = place();
		const by = now - last;
		last = now;
		if (Math.abs(by) > JUMP) return;
		// It may come into sight already running.
		const before = speed ?? by / dt;
		// A hand trembles, and the wagons are too heavy to notice.
		speed = before + (by / dt - before) * Math.min(1, 0.25 * dt);
		if (Math.abs(speed) < 0.01) speed = 0;
		const leaned = body.lean;
		body = sway(body, (speed - before) / dt, dt);
		if (body.lean !== leaned) tilt(body.lean);
	};
	onFrame((dt) => {
		if (goal !== undefined) {
			// The focus or a finger took it somewhere else: from here on it is theirs.
			if (Math.abs(track.scrollLeft - ride.at) > 2) goal = undefined;
			else {
				ride = advance(ride, goal, dt);
				move(ride.at);
				if (ride.at === goal) giveBack();
			}
			restSoon();
		}
		if (reduced) return;
		lean(dt);
		runByItself(dt);
	});
	onActive((now) => {
		active = now;
		last = place();
		speed = undefined;
		if (now) {
			// Nor does it leave in front of whoever has just come back.
			patience = Math.max(patience, STAY);
			return;
		}
		// Nobody is left with an empty platform, nor comes back to see it come in.
		if (isGoing() || isGone()) {
			comeBack();
			stopNow();
		}
		if (goal !== undefined) {
			move(goal);
			giveBack();
			restSoon();
		}
		body = { lean: 0, turn: 0 };
		tilt(0);
	});

	/* ---------- its arrival ---------- */

	const stopNow = () => {
		for (const arrival of track.getAnimations()) arrival.finish();
	};
	const onArrival = () => {
		// It may also be the one that leaves, or one that somebody has already stopped.
		if (isGoing() || !track.getAnimations().some(({ playState }) => playState === 'running'))
			return;
		// It does not leave with what has the focus on board. Without anyone, it is another train.
		if (track.contains(document.activeElement)) return stopNow();
		giveBack();
		track.scrollTo({ left: 0, behavior: 'instant' });
		track.dataset.arriving = '';
		last = place();
		speed = undefined;
		announce();
	};
	const onStopped = () => {
		if (isGoing()) {
			dropCars();
			track.dataset.gone = '';
			track.removeAttribute('data-going');
			track.removeAttribute('data-moving');
			patience = EMPTY;
			return announce();
		}
		track.removeAttribute('data-arriving');
		announce();
	};
	// The doors of the wagons move too, but those are transitions.
	track.addEventListener('animationstart', onArrival, { signal });
	track.addEventListener('animationend', onStopped, { signal });
	track.addEventListener('animationcancel', onStopped, { signal });
	onArrival();
	// With the keyboard on board it does not leave.
	track.addEventListener(
		'focusin',
		({ target }) => {
			if (!isGoing()) return;
			call();
			goTo(wagons.indexOf(target as HTMLAnchorElement));
		},
		{ signal }
	);

	/* ---------- the map ---------- */

	const onClick = (event: MouseEvent) => {
		const stop = (event.target as Element).closest('[data-stop-of]');
		if (!stop || event.ctrlKey || event.metaKey || event.shiftKey) return;
		event.preventDefault();
		call();
		const chosen = stops.indexOf(stop);
		wagons[chosen]!.focus({ preventScroll: true });
		goTo(chosen);
		// On a phone the train may be above the window.
		track.parentElement!.scrollIntoView({
			behavior: reduced || !active ? 'instant' : 'smooth',
			block: 'nearest'
		});
	};
	root.addEventListener('click', onClick, { signal });

	/* ---------- the wheel ---------- */

	let turned = 0;
	let lastTurn = 0;
	const onWheel = (event: WheelEvent) => {
		if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) patience = Math.max(patience, THEIRS);
		// Some browsers already turn it sideways when Shift is down, and some leave it to the page.
		const by = event.deltaY || event.deltaX;
		if (!event.shiftKey || event.ctrlKey || !by) return;
		event.preventDefault();
		call();
		if (event.timeStamp - lastTurn > 3 * REST) turned = 0;
		lastTurn = event.timeStamp;
		turned += by * (event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 1 : LINE);
		if (Math.abs(turned) < NOTCH) return;
		const all = places();
		const next = nearest(all, goal ?? track.scrollLeft) + Math.sign(turned);
		turned = 0;
		if (next >= 0 && next < all.length) goTo(next);
	};
	root.addEventListener('wheel', onWheel, { signal, passive: false });

	/* ---------- the mouse ---------- */

	let pulled = false;
	const take = (event: PointerEvent) => {
		pulled = false;
		if (track.hasAttribute('data-arriving') || event.button !== 0) return;
		// Whoever touches the train stops it. A finger goes on by itself from here.
		patience = THEIRS;
		goal = undefined;
		ride.speed = 0;
		if (event.pointerType === 'mouse')
			hand = { x: event.clientX, time: event.timeStamp, pulling: false };
		else if (track.hasAttribute('data-driven')) restSoon();
	};
	const pull = (event: PointerEvent) => {
		if (!hand) return;
		// It was let go out of the window.
		if (!(event.buttons & 1)) return letGo(event);
		const by = hand.x - event.clientX;
		if (!hand.pulling) {
			if (Math.abs(by) <= TOUCH) return;
			track.setPointerCapture(event.pointerId);
			drive();
			track.dataset.grab = 'held';
			track.dataset.moving = '';
			ride.at = track.scrollLeft;
			pulled = true;
		} else {
			const frames = Math.max(event.timeStamp - hand.time, 4) / FRAME;
			ride.speed = (ride.speed + by / frames) / 2;
			move(ride.at + by);
		}
		hand = { x: event.clientX, time: event.timeStamp, pulling: true };
	};
	const letGo = (event: PointerEvent) => {
		if (!hand) return;
		if (event.timeStamp - hand.time > RESTED) ride.speed = 0;
		const { pulling } = hand;
		hand = undefined;
		track.dataset.grab = '';
		if (pulling) goTo(landing(places(), ride));
		restSoon();
	};
	track.dataset.grab = '';
	track.addEventListener('pointerdown', take, { signal });
	addEventListener('pointermove', pull, { signal });
	addEventListener('pointerup', letGo, { signal });
	addEventListener('pointercancel', letGo, { signal });
	// A link is something the browser drags on its own, with a ghost of it under the cursor.
	track.addEventListener('dragstart', (event) => event.preventDefault(), { signal });
	// After a pull the browser may also send a click, and nobody asked for that link.
	track.addEventListener(
		'click',
		(event) => {
			if (!pulled || event.detail === 0) return;
			event.preventDefault();
			event.stopPropagation();
		},
		{ signal, capture: true }
	);

	return () => {
		listening.abort();
		clearTimeout(resting);
		if (isGoing() || isGone()) comeBack();
		middle.disconnect();
		leave();
		for (const state of ['arriving', 'driven', 'moving', 'grab'])
			track.removeAttribute(`data-${state}`);
		tilt(0);
	};
};

export default station;
