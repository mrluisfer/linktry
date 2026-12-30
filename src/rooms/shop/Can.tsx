import type { SVGProps } from 'react';

type Props = SVGProps<SVGSVGElement> & { color: string; letter: string };

export function Can({ color, letter, ...props }: Props) {
	return (
		<svg viewBox="0 0 48 74" aria-hidden="true" {...props}>
			<path fill="#c9ccd6" d="M10 3h28l3 7H7Z" />
			<rect x="4" y="9" width="40" height="56" rx="7" fill={color} />
			<path fill="#fff" fillOpacity=".45" d="M10 13h5v48h-5Z" />
			<circle cx="26" cy="37" r="12" fill="#fff1d9" />
			<text
				x="26"
				y="43"
				textAnchor="middle"
				fontFamily="var(--font-dela)"
				fontWeight="400"
				fontSize="16"
				fill="#1b1626"
			>
				{letter}
			</text>
			<path fill="#a9adba" d="M7 65h34l-3 6H10Z" />
		</svg>
	);
}
