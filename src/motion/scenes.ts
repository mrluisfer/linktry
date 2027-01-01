import type { SceneLoader } from './scene.ts';

/** Each scene is a file of its own that downloads when its room is one window away. */
export const scenes = {
	wind: () => import('@/building/wind.scene.ts'),
	batwing: () => import('@/building/batwing.scene.ts'),
	zuiun: () => import('@/building/zuiun.scene.ts'),
	garden: () => import('@/building/garden.scene.ts'),
	'la-reta': () => import('@/rooms/arcade/la-reta.scene.ts'),
	desk: () => import('@/rooms/studio/desk.scene.ts'),
	leetcode: () => import('@/rooms/studio/leetcode.scene.ts'),
	stage: () => import('@/rooms/live/stage.scene.ts'),
	tea: () => import('@/rooms/cafe/tea.scene.ts'),
	ship: () => import('@/rooms/cafe/ship.scene.ts'),
	vending: () => import('@/rooms/shop/vending.scene.ts'),
	station: () => import('@/rooms/station/station.scene.ts')
} satisfies Record<string, SceneLoader>;

export type SceneName = keyof typeof scenes;
