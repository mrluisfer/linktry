import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Go } from '@/ui/Go.tsx';
import { Crowd } from './Crowd.tsx';
import { Lights } from './Lights.tsx';
import { Turntable } from './Turntable.tsx';

/** A night at the club: the lights, the record that plays and everyone in front of it. */
export function Stage({ site: { music } }: RoomProps) {
	return (
		<>
			<Lights />
			<Turntable cover={music.cover} title={`${music.title}: ${music.count}`} line={music.line}>
				<Go href={music.url} tone="spotify">
					<Brand id="spotify-white" />
					Listen on Spotify
				</Go>
			</Turntable>
			<Crowd />
		</>
	);
}
