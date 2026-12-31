import type { Metadata } from 'next';
import { Bench } from '@/workshop/Bench.tsx';
import { pieces } from '@/workshop/pieces.tsx';

export const metadata: Metadata = { title: 'Workshop', robots: { index: false } };

/** Every piece of the building on its own, to see it up close. Only while developing. */
export default async function WorkshopPage({
	searchParams
}: {
	searchParams: Promise<{ piece?: string }>;
}) {
	const { piece } = await searchParams;
	const list = pieces.map(({ id, name, group }) => ({ id, name, group }));
	return <Bench pieces={list} shown={list.find(({ id }) => id === piece) ?? list[0]!} />;
}
