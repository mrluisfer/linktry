'use client';

import { useEffect, type ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';
import { THEMES, type Theme } from '@/lib/sky.ts';
import { followSky, useTheme } from '@/motion/preferences.ts';
import styles from './ThemeButton.module.css';

const LOOKS: Record<Theme, { name: string; hint: string; icon: ReactNode }> = {
	light: {
		name: 'Light',
		hint: 'Always day.',
		icon: (
			<>
				<circle r="4.6" fill="currentColor" stroke="none" />
				<path d="M0-8.2v-1.6M0 8.2v1.6M8.2 0h1.6M-8.2 0h-1.6M5.8-5.8l1.1-1.1M-5.8 5.8l-1.1 1.1M5.8 5.8l1.1 1.1M-5.8-5.8l-1.1-1.1" />
			</>
		)
	},
	dark: {
		name: 'Dark',
		hint: 'Always night.',
		icon: <path d="M2.6-9A9 9 0 1 0 9 2.6 7.4 7.4 0 0 1 2.6-9Z" fill="currentColor" stroke="none" />
	},
	system: {
		name: 'System',
		hint: 'Same as your device.',
		icon: <path d="M-9-7.5H9v11H-9zM-4.5 8h9M0 4v4" />
	},
	auto: {
		name: 'Auto',
		hint: 'Sun by day and moon by night, on your clock.',
		icon: <path d="M9 0A9 9 0 1 1-9 0 9 9 0 0 1 9 0ZM0-5V.4l3.4 2.2" />
	}
};

function Icon({ theme }: { theme: Theme }) {
	return (
		<svg
			width="20"
			height="20"
			viewBox="-12 -12 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.4"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{LOOKS[theme].icon}
		</svg>
	);
}

/** Opens the four themes. The browser closes them: with Escape, or by touching anywhere else. */
export function ThemeButton({ className }: { className?: string }) {
	const [theme, setTheme] = useTheme();
	useEffect(followSky, []);
	return (
		<>
			<button
				type="button"
				className={className}
				popoverTarget="themes"
				aria-label={`Theme: ${LOOKS[theme].name}`}
			>
				<Icon theme={theme} />
			</button>
			<div id="themes" popover="auto" className={styles.menu}>
				<fieldset aria-describedby="theme-hint">
					<legend className="sr-only">Theme</legend>
					<div className={styles.options}>
						{THEMES.map((option) => (
							<label key={option} className={styles.option}>
								<input
									type="radio"
									name="theme"
									className="sr-only"
									checked={option === theme}
									onChange={() => {
										buzz(10);
										setTheme(option);
									}}
								/>
								<Icon theme={option} />
								{LOOKS[option].name}
							</label>
						))}
					</div>
				</fieldset>
				<p id="theme-hint" className={styles.hint}>
					{LOOKS[theme].hint}
				</p>
			</div>
		</>
	);
}
