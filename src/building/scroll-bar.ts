/** No shorter than this, however long the page is: a hand has to catch it. */
const SHORTEST = 48;

/** All in pixels: the window, the whole page and the rail the bar runs along. */
export type Lengths = { view: number; page: number; rail: number };

/** How long the bar is: as much of its rail as the window shows of the page. */
export function barLength({ view, page, rail }: Lengths): number {
	return Math.min(rail, Math.max(SHORTEST, (rail * view) / page));
}

/** How far the page goes for the bar to start at `top`, from the one of its rail. */
export function scrollFor(top: number, lengths: Lengths): number {
	const { view, page, rail } = lengths;
	const free = rail - barLength(lengths);
	if (free <= 0) return 0;
	return Math.max(0, Math.min(1, top / free)) * (page - view);
}

/**
 * Takes the page where a hand leaves the bar. The other way round it is CSS: the browser moves the bar with the
 * page, however busy it is, once it knows how long it is and how much of the rail is left.
 */
export function holdScroll(rail: HTMLElement): () => void {
	const root = document.documentElement;
	const bar = rail.firstElementChild as HTMLElement;
	const listening = new AbortController();
	const { signal } = listening;
	let lengths: Lengths = { view: 1, page: 1, rail: 1 };
	/** From the top of the bar to the hand that holds it. */
	let grip: number | undefined;

	const measure = () => {
		lengths = { view: root.clientHeight, page: root.scrollHeight, rail: rail.clientHeight };
		// On a page that fits there is nowhere to go.
		rail.toggleAttribute('data-idle', lengths.page <= lengths.view);
		const length = barLength(lengths);
		bar.style.height = `${length}px`;
		bar.style.setProperty('--free', `${lengths.rail - length}px`);
	};
	const size = new ResizeObserver(measure);
	size.observe(root);
	size.observe(rail);

	const drag = (y: number, behavior: ScrollBehavior) =>
		scrollTo({ top: scrollFor(y - rail.getBoundingClientRect().top - grip!, lengths), behavior });
	rail.addEventListener(
		'pointerdown',
		({ button, clientY, pointerId }) => {
			if (button !== 0) return;
			const { top, bottom, height } = bar.getBoundingClientRect();
			const caught = clientY >= top && clientY <= bottom;
			grip = caught ? clientY - top : height / 2;
			rail.setPointerCapture(pointerId);
			rail.dataset.held = '';
			// Anywhere else of the rail the page comes to the hand, at the pace of every other trip.
			if (!caught) drag(clientY, 'auto');
		},
		{ signal }
	);
	rail.addEventListener(
		'pointermove',
		({ clientY }) => {
			if (grip !== undefined) drag(clientY, 'instant');
		},
		{ signal }
	);
	rail.addEventListener(
		'lostpointercapture',
		() => {
			grip = undefined;
			delete rail.dataset.held;
		},
		{ signal }
	);
	// As with the bar of the browser, what had the focus keeps it.
	rail.addEventListener('mousedown', (event) => event.preventDefault(), { signal });
	return () => {
		size.disconnect();
		listening.abort();
	};
}
