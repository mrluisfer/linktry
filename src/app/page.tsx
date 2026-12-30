import { MotionButton, SkyButton } from '@/building/Controls.tsx';
import { content } from '@/lib/content.ts';
import { buildJsonLd } from '@/lib/json-ld.ts';

export const revalidate = 3600;

export default function Page() {
	const jsonLd = JSON.stringify(buildJsonLd(content)).replace(/</g, '\\u003c');
	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
			<main>
				<h1 className="font-big">{content.name}</h1>
				<SkyButton />
				<MotionButton />
			</main>
		</>
	);
}
