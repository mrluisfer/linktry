'use client';

import { useEffect, useState } from 'react';
import { buzz } from '@/lib/haptics.ts';
import { Pill } from '@/ui/Go.tsx';
import { Tick } from '@/ui/Tick.tsx';

const THANKS_LASTS = 1700;

/** Copies the address. If the browser refuses, writes it down so it can be copied by hand. */
export function CopyEmail({ email }: { email: string }) {
	const [state, setState] = useState<'ready' | 'copied' | 'refused'>('ready');

	useEffect(() => {
		if (state !== 'copied') return;
		const timer = setTimeout(() => setState('ready'), THANKS_LASTS);
		return () => clearTimeout(timer);
	}, [state]);

	const copy = async () => {
		buzz(10);
		try {
			await navigator.clipboard.writeText(email);
			setState('copied');
		} catch {
			setState('refused');
		}
	};

	return (
		<>
			{state !== 'refused' && (
				<Pill onClick={copy}>
					{state === 'ready' ? (
						'Copy address'
					) : (
						<>
							Copied <Tick />
						</>
					)}
				</Pill>
			)}
			<p
				role="status"
				className={state === 'refused' ? 'pointer-events-auto self-center select-all' : 'sr-only'}
			>
				{state === 'copied' && 'Copied'}
				{state === 'refused' && email}
			</p>
		</>
	);
}
