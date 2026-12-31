import { getProject } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { Tick } from '@/ui/Tick.tsx';
import { Cat } from './Cat.tsx';
import styles from './Desk.module.css';
import { NeovimMark } from './NeovimMark.tsx';

/** Luis's terminal at work, with the cat on top of the screen. */
export function Desk({ site }: RoomProps) {
	return (
		<>
			<div className={styles.table} />
			<div data-terminal className={styles.screen} aria-hidden="true">
				<div data-log>
					<div>~ ❯ git push origin main</div>
					<div>
						<span data-tick>
							<Tick />
						</span>
						{' shipped'}
					</div>
				</div>
				<span data-prompt>{'~ ❯ '}</span>
				<span data-line />
				<span className={`loop ${styles.cursor}`} />
			</div>
			<Cat />
			<Caption title="Lives in Neovim" mark={<NeovimMark className={styles.mark} />}>
				<Go href={getProject(site, 'nvim').url} tone="mustard">
					Use my config
				</Go>
			</Caption>
		</>
	);
}
