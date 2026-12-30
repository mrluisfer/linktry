import { getLink } from '@/lib/lookup.ts';
import { Lazy } from '@/motion/Lazy.tsx';
import type { RoomProps } from '@/rooms/types.ts';
import { Go } from '@/ui/Go.tsx';
import { PhotoStack } from './PhotoStack.tsx';

export function Photos({ site }: RoomProps) {
	const instagram = getLink(site, 'instagram');
	return (
		<Lazy>
			<PhotoStack photos={site.photos}>
				<Go href={instagram.url}>{instagram.handle}</Go>
			</PhotoStack>
		</Lazy>
	);
}
