'use client';

import { useLoudness } from '@/motion/preferences.ts';
import { Volume } from '@/ui/Volume.tsx';
import styles from './LaReta.module.css';

/** The stadium only sounds while someone plays. How loud, or not at all, is kept for the next visit. */
export function SoundButton() {
	const [loudness, setLoudness] = useLoudness();
	return (
		<Volume
			of="the stadium"
			opens="down"
			className={styles.sound}
			{...loudness}
			onChange={setLoudness}
		/>
	);
}
