import type { CSSProperties } from 'react';
import type { Project } from '@content/schema.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Can } from './Can.tsx';
import styles from './Shop.module.css';

/** The widest window and what a can takes of it: enough copies must pass to never see a gap. */
const WINDOW = 760;
const CAN = 164;

/** What the big window says until somebody picks: the cans go by, and an arrow points at the machine. */
export function Invite({ projects, shown }: { projects: Project[]; shown: boolean }) {
	const copies = 1 + Math.ceil(WINDOW / (projects.length * CAN));
	const parade = { '--copies': copies, '--cans': projects.length } as CSSProperties;
	return (
		<div data-invite data-shown={shown || undefined} inert={!shown} className={styles.invite}>
			<div className={styles.belt} aria-hidden="true">
				<div className={`loop ${styles.parade}`} style={parade}>
					{Array.from({ length: copies }, (_, copy) =>
						projects.map((project, i) => (
							<span
								key={`${project.id}-${copy}`}
								className={`loop ${styles.walker}`}
								style={{ animationDelay: `${i * -0.37}s` }}
							>
								<Can project={project} />
							</span>
						))
					)}
				</div>
			</div>
			<Caption
				title="Pick a can"
				mark={
					<svg className={`loop ${styles.arrow}`} viewBox="0 0 24 24" aria-hidden="true">
						<path
							d="M21 12H4m8-8-8 8 8 8"
							fill="none"
							stroke="currentColor"
							strokeWidth="4.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				}
				text="Each one is a project. Choose yours and it opens right here."
			/>
		</div>
	);
}
