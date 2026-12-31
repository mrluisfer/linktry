import { useEffect, useEffectEvent } from 'react';

/**
 * Calls `then` when `waiting` has held the same truthy value for `ms`. A new value starts the count
 * again; a falsy one, or leaving the page, calls it off.
 */
export function useAfter(ms: number, waiting: unknown, then: () => void) {
	const onTime = useEffectEvent(then);
	useEffect(() => {
		if (!waiting) return;
		const timer = setTimeout(() => onTime(), ms);
		return () => clearTimeout(timer);
	}, [ms, waiting]);
}
