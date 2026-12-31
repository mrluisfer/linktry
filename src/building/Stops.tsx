'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';

/**
 * Unfolds one sign at a time: the one under the cursor, the one with the focus or, on a touch screen,
 * the one that got a tap. There, the second tap is the one that follows the link.
 */
export function Stops({ className, children }: { className?: string; children: ReactNode }) {
	const list = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const root = list.current!;
		const controller = new AbortController();
		let open: HTMLElement | null = null;
		let finger = false;

		const show = (next: HTMLElement | null) => {
			if (next === open) return;
			for (const [stop, on] of [
				[open, false],
				[next, true]
			] as const) {
				stop?.toggleAttribute('data-open', on);
				if (stop?.ariaExpanded) stop.ariaExpanded = String(on);
			}
			open = next;
		};
		const stopOf = ({ target }: Event) =>
			target instanceof Element ? target.closest<HTMLElement>('[data-stop-sign]') : null;
		const on = { signal: controller.signal };

		root.addEventListener(
			'pointerover',
			(event) => event.pointerType !== 'touch' && show(stopOf(event)),
			on
		);
		root.addEventListener(
			'pointerleave',
			(event) => event.pointerType !== 'touch' && show(null),
			on
		);
		root.addEventListener(
			'focusin',
			(event) => (event.target as Element).matches(':focus-visible') && show(stopOf(event)),
			on
		);
		root.addEventListener('focusout', (event) => stopOf(event) === open && show(null), on);
		root.addEventListener(
			'click',
			(event) => {
				const stop = stopOf(event);
				const tap = finger && event.detail > 0;
				if (!stop || (event.detail > 0 && !tap)) return;
				if (tap && stop !== open) event.preventDefault();
				show(stop === open ? null : stop);
				if (tap) buzz(8);
			},
			on
		);
		document.addEventListener(
			'pointerdown',
			(event) => {
				finger = event.pointerType === 'touch';
				if (finger && !root.contains(event.target as Node)) show(null);
			},
			on
		);
		document.addEventListener('keydown', ({ key }) => key === 'Escape' && show(null), on);
		return () => controller.abort();
	}, []);

	return (
		<ul ref={list} className={className}>
			{children}
		</ul>
	);
}
