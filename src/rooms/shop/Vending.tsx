'use client';

import { useState, type CSSProperties } from 'react';
import type { Project } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import { Can } from './Can.tsx';
import { Invite } from './Invite.tsx';
import { ProjectPanel } from './ProjectPanel.tsx';
import styles from './Shop.module.css';

/** Without JavaScript nobody can pick a can, so every project is laid out one after another. */
const ALL_ON_DISPLAY = `
[data-room='vending'] { height: auto !important; }
[data-project] { display: flex !important; grid-area: auto !important; }
[data-invite] { display: none !important; }
`;

/** It calls whoever goes by, and thanks whoever has picked. */
function Marquee({ picked }: { picked?: Project }) {
	const call = picked ? (
		<>
			<span lang="ja">ありがとうございます</span> ★ ENJOY YOUR {picked.short.toUpperCase()} ★{' '}
		</>
	) : (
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

/** Each can is a new element, so it says so itself as it lands on the page: vending.scene.ts drops it. */
const announce = (can: SVGSVGElement | null) => {
	can?.dispatchEvent(new Event('can', { bubbles: true }));
};

/** A vending machine with one can per project. The one you pick shows up next door. */
export function Vending({ projects }: { projects: Project[] }) {
	// The last two, so the can in the tray can leave as the next one comes. By the id of its project: when
	// the page refreshes its data, the projects are new objects.
	const [picks, setPicks] = useState<{ turn: number; id: string }[]>([]);
	const last = picks.at(-1);
	const picked = projects.find(({ id }) => id === last?.id);

	const pick = (project: Project) => {
		buzz([10, 120, 30]);
		setPicks([...picks.slice(-1), { turn: (last?.turn ?? 0) + 1, id: project.id }]);
	};

	return (
		<div className={styles.shop}>
			<noscript>
				<style>{ALL_ON_DISPLAY}</style>
			</noscript>
			<div className={styles.corner}>
				<div data-machine className={styles.machine}>
					<Marquee picked={picked} />
					<div className={styles.window}>
						<div role="group" aria-label="Projects" className={styles.shelf}>
							{projects.map((project, i) => (
								<button
									key={project.id}
									type="button"
									data-slot={project.id}
									aria-pressed={project === picked}
									className={styles.slot}
									onClick={() => pick(project)}
								>
									{/* The scene drops the outer one, the invitation moves the next, and the hand the can. */}
									<span data-stock className={styles.stock}>
										<span
											className={picked ? styles.stand : `loop ${styles.stand} ${styles.asking}`}
											style={{ '--i': i } as CSSProperties}
										>
											<Can project={project} className={styles.can} />
										</span>
									</span>
									<span className={styles.rail}>
										<span className={styles.label}>{project.short}</span>
									</span>
								</button>
							))}
						</div>
						<div className={styles.glass} aria-hidden="true">
							<span data-shine className={styles.shine} />
							<span className={`loop ${styles.glint}`} />
						</div>
					</div>
					<div data-tray className={styles.tray} aria-hidden="true">
						{picks.map((pick) => {
							const project = projects.find(({ id }) => id === pick.id);
							const role = pick === last ? { 'data-can': pick.id } : { 'data-gone': '' };
							return (
								project && (
									<Can
										key={pick.turn}
										ref={announce}
										{...role}
										project={project}
										className={styles.fallen}
									/>
								)
							);
						})}
						<span data-flap className={styles.flap} />
					</div>
				</div>
			</div>
			<div data-projects aria-live="polite" className={styles.projects}>
				<Invite projects={projects} shown={!picked} />
				{projects.map((project) => (
					<ProjectPanel
						key={project.id}
						project={project}
						shown={project === picked}
						inert={picked && project !== picked}
					/>
				))}
			</div>
		</div>
	);
}
