'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { Project } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import { Can } from './Can.tsx';
import { ProjectPanel } from './ProjectPanel.tsx';
import styles from './Shop.module.css';

/** Without JavaScript nobody can pick a can, so every project is laid out one after another. */
const ALL_ON_DISPLAY = `
[data-room='vending'] { height: auto !important; }
[data-project] { display: flex !important; }
`;

function Marquee() {
	const call = (
		<>
			<span lang="ja">いらっしゃいませ</span> ★ PICK A CAN ★{' '}
		</>
	);
	return (
		<p className={styles.marquee} aria-hidden="true">
			<span className={`loop ${styles.call}`}>
				{call}
				{call}
				{call}
				{call}
			</span>
		</p>
	);
}

/** A vending machine with one can per project. The one you pick shows up next door. */
export function Vending({ projects }: { projects: Project[] }) {
	const [picked, setPicked] = useState(projects[0]!);
	const [cans, setCans] = useState(0);
	const tray = useRef<HTMLDivElement>(null);

	// The new can is already in the tray: vending.scene.ts makes it fall there.
	useLayoutEffect(() => {
		if (cans > 0) tray.current!.dispatchEvent(new Event('can', { bubbles: true }));
	}, [cans]);

	const pick = (project: Project) => {
		buzz([10, 120, 30]);
		setPicked(project);
		setCans(cans + 1);
	};

	return (
		<div className={styles.shop}>
			<noscript>
				<style>{ALL_ON_DISPLAY}</style>
			</noscript>
			<div className={styles.corner}>
				<div data-machine className={styles.machine}>
					<Marquee />
					<div role="group" aria-label="Projects" className={styles.shelf}>
						{projects.map((project) => (
							<button
								key={project.id}
								type="button"
								aria-pressed={project === picked}
								className={styles.slot}
								onClick={() => pick(project)}
							>
								<Can color={project.color} letter={project.short[0]!} className={styles.can} />
								<span className={styles.label}>{project.short}</span>
							</button>
						))}
					</div>
					<div ref={tray} data-tray className={styles.tray} aria-hidden="true">
						{cans > 0 && (
							<Can
								key={cans}
								data-can={picked.id}
								color={picked.color}
								letter={picked.short[0]!}
								className={styles.fallen}
							/>
						)}
					</div>
				</div>
			</div>
			<div aria-live="polite" className={styles.projects}>
				{projects.map((project) => (
					<ProjectPanel key={project.id} project={project} shown={project === picked} />
				))}
			</div>
		</div>
	);
}
