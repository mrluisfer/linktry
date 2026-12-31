'use client';

import { useEffect, useRef, type HTMLAttributes, type Ref } from 'react';
import { hostScene } from './scene.ts';
import { scenes, type SceneName } from './scenes.ts';

type Props = HTMLAttributes<HTMLElement> & {
	as?: 'div' | 'header' | 'article';
	/** Leave it out when the element only has CSS loops. */
	scene?: SceneName;
};

/** An element whose endless animations rest while nobody is looking. */
export function SceneHost({ as: Tag = 'div', scene, children, ...props }: Props) {
	const root = useRef<HTMLElement>(null);
	// New children may be new elements, and a scene would go on moving the old ones, out of the page.
	useEffect(() => hostScene(root.current!, scene && scenes[scene]), [scene, children]);
	return (
		<Tag ref={root as Ref<never>} {...props}>
			{children}
		</Tag>
	);
}
