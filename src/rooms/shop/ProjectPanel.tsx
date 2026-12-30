import Image from 'next/image';
import type { Project } from '@content/schema.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import styles from './Shop.module.css';

export function ProjectPanel({ project, shown }: { project: Project; shown: boolean }) {
	return (
		<div data-project={project.id} data-shown={shown || undefined} className={styles.project}>
			<Image
				src={project.image}
				alt=""
				width={960}
				height={505}
				sizes="(min-width: 780px) 560px, 90vw"
				className={styles.shot}
			/>
			<div className={styles.fade} />
			<Caption title={project.name} text={project.summary}>
				<Go href={project.url}>
					Open project<span className="sr-only"> {project.name}</span>
				</Go>
			</Caption>
		</div>
	);
}
