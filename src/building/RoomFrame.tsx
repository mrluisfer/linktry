import type { CSSProperties } from 'react';
import type { RoomId } from '@content/schema.ts';
import { SceneHost } from '@/motion/SceneHost.tsx';
import { rooms } from '@/rooms/registry.tsx';
import type { RoomProps } from '@/rooms/types.ts';
import styles from './Floor.module.css';

/** The four walls of a room: its size, its color and what lives inside. */
export function RoomFrame({ id, ...props }: RoomProps & { id: RoomId }) {
	const { size, bg, fg, scene, Room } = rooms[id];
	const walls = {
		'--s': size.s,
		'--m': size.m,
		'--h': `${size.h}px`,
		'--hm': `${size.hm}px`,
		'--rows': size.rows ?? 1,
		'--bg': bg,
		'--fg': fg
	} as CSSProperties;
	return (
		<SceneHost as="article" scene={scene} data-room={id} className={styles.room} style={walls}>
			<Room {...props} />
		</SceneHost>
	);
}
