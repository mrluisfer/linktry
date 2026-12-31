import { notFound } from 'next/navigation';
import { content } from '@/lib/content.ts';
import { getGithubStats } from '@/lib/github.ts';
import { pieces } from '@/workshop/pieces.tsx';

/** One piece and nothing else: what the bench shows inside its window. */
export default async function PiecePage({ params }: { params: Promise<{ piece: string }> }) {
	const { piece: id } = await params;
	const piece = pieces.find((piece) => piece.id === id);
	if (!piece) notFound();
	const github = await getGithubStats(content.githubUser, content.repositoryUrl);
	return <main>{piece.show({ site: content, github })}</main>;
}
