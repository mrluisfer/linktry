import { Moonlight } from '@/building/Batwing.tsx';
import styles from '@/building/Building.module.css';
import { EavePaint } from '@/building/Eave.tsx';
import { Floor } from '@/building/Floor.tsx';
import { Footer } from '@/building/Footer.tsx';
import { Garden } from '@/building/Garden.tsx';
import { Haptics } from '@/building/Haptics.tsx';
import { Panel, type PanelStop } from '@/building/Panel.tsx';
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

export default async function Page() {
	const github = await getGithubStats(content.githubUser, content.repositoryUrl);
	const jsonLd = JSON.stringify(buildJsonLd(content)).replace(/</g, '\\u003c');
	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
			<EavePaint />
			<Roof site={content} />
			<main className={styles.building}>
				{content.floors.map((floor, i) => (
					<Floor key={floor.id} floor={floor} first={i === 0} site={content} github={github} />
				))}
			</main>
			<Footer site={content} github={github} />
			<Garden />
			<Panel stops={stops} />
			<Haptics />
			<Moonlight />
		</>
	);
}
