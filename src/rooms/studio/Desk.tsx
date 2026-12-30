import { getProject } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { Cat } from './Cat.tsx';
import styles from './Desk.module.css';

/** Luis's terminal at work, with the cat on top of the screen. */
export function Desk({ site }: RoomProps) {
	return (
		<>
			<div className={styles.table} />
			<div data-terminal className={styles.screen} aria-hidden="true">
				<span data-line>~ ❯ git push origin main</span>
				<span data-shipped>
					{'\n'}
					<svg className="inline" width="13" height="11" viewBox="0 0 13 11">
						<path d="m1 6 4 4 7-9" fill="none" stroke="currentColor" strokeWidth="2" />
					</svg>
					{' shipped '}
				</span>
				<span className={`loop ${styles.cursor}`} />
			</div>
			<Cat />
			<Caption title="Lives in Neovim">
				<Go href={getProject(site, 'nvim').url} tone="mustard">
					Steal my config
				</Go>
			</Caption>
		</>
	);
}
