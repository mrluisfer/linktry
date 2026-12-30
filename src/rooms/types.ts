import type { ReactNode } from 'react';
import type { Site } from '@content/schema.ts';
import type { GithubStats } from '@/lib/github.ts';

/** Columns (of 12 on a desk, of 6 on a phone) and heights in pixels. */
export type RoomSize = { s: number; m: 3 | 6; h: number; hm: number; rows?: 2 };

export type RoomProps = { site: Site; github: GithubStats };

export type RoomDef = {
	size: RoomSize;
	bg: string;
	fg: string;
	Room: (props: RoomProps) => ReactNode;
};
