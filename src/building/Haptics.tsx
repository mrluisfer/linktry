'use client';

import { useEffect } from 'react';
import { buzz } from '@/lib/haptics.ts';

/** Every link answers with a short tap. Rooms with their own pattern call buzz() themselves. */
export function Haptics() {
	useEffect(() => {
		const onClick = ({ target }: MouseEvent) => {
			if (target instanceof Element && target.closest('a')) buzz(12);
		};
		document.addEventListener('click', onClick);
		return () => document.removeEventListener('click', onClick);
	}, []);
	return null;
}
