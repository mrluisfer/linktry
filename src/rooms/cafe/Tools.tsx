import type { CSSProperties, ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';
import { INKS, type Tool } from './drawing.ts';
import styles from './Tools.module.css';

const NAMES = { ink: 'Ink', coral: 'Coral', pink: 'Pink' };

function Key({
	name,
	pressed,
	order = 0,
	onPress,
	children
}: {
	name: string;
	pressed: boolean;
	/** Its turn to come out, after the pencil. */
	order?: number;
	onPress: () => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			aria-label={name}
			aria-pressed={pressed}
			className={order ? `${styles.key} ${styles.out}` : styles.key}
			style={{ '--order': order } as CSSProperties}
			onClick={() => {
				buzz(10);
				onPress();
			}}
		>
			{children}
		</button>
	);
}

/** The pencil of the card. In the hand, it brings its colors and an eraser. */
export function Tools({
	tool,
	onTake
}: {
	tool: Tool | undefined;
	onTake: (tool: Tool | undefined) => void;
}) {
	return (
		<div role="group" aria-label="Draw on the card" className={styles.tools}>
			<Key name="Draw" pressed={!!tool} onPress={() => onTake(tool ? undefined : 'ink')}>
				<svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
					<path d="M3 21l1.2-5L15.6 4.4a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L8.2 19.8zM13.4 6.6l4 4" />
				</svg>
			</Key>
			{tool && (
				<>
					{INKS.map((ink, i) => (
						<Key
							key={ink}
							name={NAMES[ink]}
							pressed={tool === ink}
							order={i + 1}
							onPress={() => onTake(ink)}
						>
							<span className={styles.ink} style={{ background: `var(--${ink})` }} />
						</Key>
					))}
					<Key
						name="Eraser"
						pressed={tool === 'eraser'}
						order={INKS.length + 1}
						onPress={() => onTake('eraser')}
					>
						<svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
							<path d="M4.6 13.4l8.8-8.8a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 19H8.2l-3.6-3.6a1.4 1.4 0 0 1 0-2zM9 9l6 6M11 19h9" />
						</svg>
					</Key>
				</>
			)}
		</div>
	);
}
