import Image from 'next/image';
import type { Project } from '@content/schema.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { Can } from './Can.tsx';
import styles from './Shop.module.css';

/** While it leaves it is still in view, but `inert`: nobody can press it or hear it any more. */
export function ProjectPanel({
	project,
	shown,
	inert
}: {
	project: Project;
	shown: boolean;
	inert?: boolean;
}) {
	return (
		<div
			data-project={project.id}
			data-shown={shown || undefined}
			inert={inert}
			className={styles.project}
		>
			{/* The scene moves the frame with the mouse; the picture inside only comes and goes. */}
			<div data-frame className={styles.frame}>
				<Image
					src={project.image}
					alt=""
					width={960}
					height={505}
					sizes="(min-width: 780px) 560px, 90vw"
					className={styles.shot}
				/>
			</div>
			<div className={styles.fade} />
			<div data-drink className={styles.drink}>
				<Can project={project} open className={styles.opened} />
			</div>
			<Caption title={project.name} text={project.summary}>
				{project.url !== project.repository && (
					<Go href={project.url}>
						Open project<span className="sr-only"> {project.name}</span>
					</Go>
				)}
				{project.repository && (
					<Go href={project.repository} tone="line">
						<Brand id="github" />
						Open repository<span className="sr-only"> {project.name}</span>
					</Go>
				)}
			</Caption>
		</div>
	);
}
