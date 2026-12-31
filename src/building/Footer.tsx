import type { RoomProps } from '@/rooms/types.ts';

/** Tall enough for B1 to reach the top of any window, and clear of the panel. */
export function Footer({ site, github }: RoomProps) {
	const link = 'inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4';
	return (
		<footer className="mx-auto flex min-h-[calc(100svh-900px)] max-w-[1240px] flex-col items-center px-5 pt-6 pb-32 text-center text-sm">
			<p>Last stop. Thanks for visiting.</p>
			<p className="flex flex-wrap justify-center gap-x-6">
				<a href={site.repositoryUrl} target="_blank" rel="noreferrer" className={link}>
					See the code
					<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d="m12 1.8 3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9Z" />
					</svg>
					{github.stars}
					<span className="sr-only"> stars</span>
				</a>
				<a
					href={`${site.repositoryUrl}/blob/main/CREDITS.md`}
					target="_blank"
					rel="noreferrer"
					className={link}
				>
					Credits
				</a>
			</p>
		</footer>
	);
}
