/** The Neovim logo, by Jason Long (CC BY 3.0), cut out as a sticker. */
export function NeovimMark({ className }: { className?: string }) {
	const left = 'M0 155.57 155-1v728L0 572.238Z';
	const right = 'M598.94 156.982 442-1l3.181 728L600 572.22Z';
	const middle = 'M154.986 0 558 615.19 445.225 728 42 114.172Z';
	return (
		<svg className={className} viewBox="-44 -44 690 822" aria-hidden="true">
			<defs>
				<linearGradient id="nvim-left" x1="0" y1="0" x2="0" y2="1">
					<stop stopColor="#16b0ed" />
					<stop offset="1" stopColor="#0f59b2" />
				</linearGradient>
				<linearGradient id="nvim-right" x1="0" y1="0" x2="0" y2="1">
					<stop stopColor="#7db643" />
					<stop offset="1" stopColor="#367533" />
				</linearGradient>
				<linearGradient id="nvim-middle" x1="0" y1="0" x2="0" y2="1">
					<stop stopColor="#88c649" />
					<stop offset="1" stopColor="#439240" />
				</linearGradient>
			</defs>
			<g transform="translate(2 3)">
				<path
					d={`${left}${right}${middle}`}
					fill="var(--cream)"
					stroke="var(--cream)"
					strokeWidth="84"
					strokeLinejoin="round"
				/>
				<path d={left} fill="url(#nvim-left)" />
				<path d={right} fill="url(#nvim-right)" />
				<path d={middle} fill="url(#nvim-middle)" />
				<path d="m155 283.832-.213 24.168L31 124.711 42.462 113Z" fillOpacity="0.13" />
			</g>
		</svg>
	);
}
