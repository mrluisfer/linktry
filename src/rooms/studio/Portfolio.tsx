import Image from 'next/image';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Blinds } from './Blinds.tsx';

export function Portfolio({ site }: RoomProps) {
	return (
		<>
			<Image
				src="/images/portfolio-ss.webp"
				alt=""
				fill
				sizes="(min-width: 780px) 560px, 100vw"
				className="object-cover object-top-left"
			/>
			<Blinds />
			<Caption tag title="Portfolio →" href={site.websiteUrl} />
		</>
	);
}
