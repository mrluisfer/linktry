'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { systemOf, type System } from './system.ts';
import styles from './TitleBar.module.css';

type Button = { does: 'minimize' | 'maximize' | 'close'; icon: ReactNode };

const BUTTONS: Record<System, Button[]> = {
	windows: [
		{ does: 'minimize', icon: <path d="M0 5.5h10" /> },
		{ does: 'maximize', icon: <rect x=".5" y=".5" width="9" height="9" rx="1.5" /> },
		{ does: 'close', icon: <path d="m.5.5 9 9M9.5.5l-9 9" /> }
	],
	mac: [
		{ does: 'close', icon: <path d="m2.4 2.4 5.2 5.2M7.6 2.4 2.4 7.6" /> },
		{ does: 'minimize', icon: <path d="M1.5 5h7" /> },
		{ does: 'maximize', icon: <path d="M2 3.6V8h4.4ZM8 6.4V2H3.6Z" /> }
	]
};

const never = () => () => {};

/**
 * The top of the window, with the buttons of the visitor's own system. They answer to the mouse like the
 * real ones and do nothing, so they are only for the eyes: the terminal around hides them from the rest.
 */
export function TitleBar({ name }: { name: string }) {
	const system = useSyncExternalStore<System>(
		never,
		() => systemOf(navigator.userAgent),
		() => 'windows'
	);
	return (
		<div data-system={system} className={styles.bar}>
			<span className={styles.name}>{name}</span>
			<span className={styles.buttons}>
				{BUTTONS[system].map(({ does, icon }) => (
					<span key={does} data-window-button={does} className={styles.button}>
						<svg width="10" height="10" viewBox="0 0 10 10" className={styles.icon}>
							{icon}
						</svg>
					</span>
				))}
			</span>
		</div>
	);
}
