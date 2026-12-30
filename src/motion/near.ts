const waiting = new Map<Element, () => void>();
let watcher: IntersectionObserver | undefined;

/** Resolves when the element is one window away from showing. What it needs downloads then. */
export function whenNear(element: Element): Promise<void> {
	watcher ??= new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				watcher!.unobserve(target);
				waiting.get(target)?.();
				waiting.delete(target);
			}
		},
		{ rootMargin: '100% 0px' }
	);
	return new Promise((resolve) => {
		waiting.set(element, resolve);
		watcher!.observe(element);
	});
}
