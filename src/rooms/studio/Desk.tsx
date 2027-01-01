import { getProject } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { Tick } from '@/ui/Tick.tsx';
import { Cat } from './Cat.tsx';
import styles from './Desk.module.css';
import { TitleBar } from './TitleBar.tsx';

/** Luis's terminal at work, kept in a folder as big as the room, with the cat asleep on its edge. */
export function Desk({ site }: RoomProps) {
	return (
		<>
			<div data-window className={styles.window} aria-hidden="true">
				<TitleBar name="luis@building: ~" />
				<div data-terminal className={styles.terminal}>
					<div data-log>
						<div>
							<span className={styles.prompt}>~ ❯ </span>
							<span className={styles.typed}>git push origin main</span>
						</div>
						<div>
							<span data-tick className={styles.prompt}>
								<Tick />
							</span>
							{' shipped'}
						</div>
					</div>
					<span data-prompt className={styles.prompt}>
						{'~ ❯ '}
					</span>
					<span data-line className={styles.typed} />
					<span className={`loop ${styles.cursor}`} />
				</div>
			</div>
			<div data-strip className={styles.strip}>
				<Cat />
			</div>
			<Caption title="Lives in Neovim" mark={<Brand id="neovim" badge />}>
				<Go href={getProject(site, 'nvim').url} tone="mustard">
					Use my config
				</Go>
			</Caption>
		</>
	);
}
