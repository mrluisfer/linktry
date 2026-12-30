import styles from '@/building/Building.module.css';
import { Cabin } from '@/building/Cabin.tsx';
import { Floor } from '@/building/Floor.tsx';
import { Footer } from '@/building/Footer.tsx';
import { Haptics } from '@/building/Haptics.tsx';
import { Panel, type PanelStop } from '@/building/Panel.tsx';
import type { Stop } from '@/building/ride.ts';
import { Roof } from '@/building/Roof.tsx';
import { content } from '@/lib/content.ts';
import { getGithubStats } from '@/lib/github.ts';
import { buildJsonLd } from '@/lib/json-ld.ts';

export const revalidate = 3600;

const stops: PanelStop[] = [
	{ id: 'rf', button: 'R', name: 'R, Rooftop' },
	...content.floors.map(({ id, sign, name }) => {
		const button = sign.replace('F', '');
		return { id, button, name: `Floor ${button}, ${name}` };
	})
];

const signs = Object.fromEntries([
	['rf', 'RF'],
	...content.floors.map(({ id, sign }) => [id, sign])
]) as Record<Stop, string>;

export default async function Page() {
	const github = await getGithubStats(content.githubUser, content.repositoryUrl);
	const jsonLd = JSON.stringify(buildJsonLd(content)).replace(/</g, '\\u003c');
	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
			<Roof site={content} />
			<div className={styles.building}>
				<Cabin portrait={content.portrait.src} signs={signs} />
				<main>
					{content.floors.map((floor) => (
						<Floor key={floor.id} floor={floor} site={content} github={github} />
					))}
				</main>
			</div>
			<Footer site={content} github={github} />
			<Panel stops={stops} />
			<Haptics />
		</>
	);
}
