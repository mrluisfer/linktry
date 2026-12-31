import { getLink } from '@/lib/lookup.ts';
import { Lazy } from '@/motion/Lazy.tsx';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Go } from '@/ui/Go.tsx';
import { PhotoStack } from './PhotoStack.tsx';
import styles from './Photos.module.css';

export function Photos({ site }: RoomProps) {
	const instagram = getLink(site, 'instagram');
	return (
		<Lazy>
			<PhotoStack photos={site.photos}>
				<Go href={instagram.url}>
					<span className={styles.key}>
						<Brand id="instagram" />
					</span>
					{instagram.handle}
				</Go>
			</PhotoStack>
		</Lazy>
	);
}
