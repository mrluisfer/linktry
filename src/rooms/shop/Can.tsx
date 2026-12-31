import { useId, type SVGProps } from 'react';
import type { Project } from '@content/schema.ts';
import { LABELS } from './labels.tsx';

const INK = '#1b1626';
/** The whole can below its lid, and the part of it that carries the label. */
const BODY =
	'M15 17C14 27 5 28 5 40V120c0 9 8 11 10 18q33 11 66 0c2-7 10-9 10-18V40c0-12-9-13-10-23Z';
const LABEL = 'M5 35q43 13 86 0v88q-43 13-86 0Z';

/** For a project without a label of its own: its color and its first letter. */
function Plain({ color, letter }: { color: string; letter: string }) {
	return (
		<>
			<path d="M0 20h96v130H0Z" fill={color} />
			<circle cx="48" cy="84" r="25" fill="#fff1d9" />
			<text
				x="48"
				y="96"
				textAnchor="middle"
				fontFamily="var(--font-dela)"
				fontSize="32"
				fill={INK}
			>
				{letter}
			</text>
		</>
	);
}

/** The can of a project. An `open` one has its straw, ready to drink. */
export function Can({
	project,
	open,
	...props
}: SVGProps<SVGSVGElement> & {
	project: Pick<Project, 'can' | 'color' | 'short'>;
	open?: boolean;
}) {
	const label = project.can && LABELS[project.can];
	const id = useId();
	return (
		<svg viewBox="0 0 96 150" aria-hidden="true" {...props}>
			<clipPath id={`${id}label`}>
				<path d={LABEL} />
			</clipPath>
			<clipPath id={`${id}body`}>
				<path d={BODY} />
			</clipPath>
			<path d={BODY} fill={label?.metal ?? '#d5d9e6'} />
			<g clipPath={`url(#${id}label)`}>
				{label?.art ?? <Plain color={project.color} letter={project.short[0]!} />}
			</g>
			{/* Round by its light: a shine at the left, that breaks once, and the shade of the other side. */}
			<g clipPath={`url(#${id}body)`}>
				<path d="M79 10h20v140H76q6-60 3-140Z" fill={INK} fillOpacity=".24" />
				<path d="M5 10h4v140H5Z" fill={INK} fillOpacity=".16" />
				<path
					d="M9 27l5 2v58l-5 3ZM9 96l5-3v34l-5-2ZM17 31l1.8.6v36l-1.8 1.4Z"
					fill="#fff"
					fillOpacity=".62"
				/>
			</g>
			<path
				d={`${BODY}M5 36q43 13 86 0M5 122q43 13 86 0`}
				fill="none"
				stroke={INK}
				strokeWidth="3.5"
				strokeLinejoin="round"
			/>
			<ellipse cx="48" cy="17" rx="33" ry="10" fill="#e4e8f2" stroke={INK} strokeWidth="3.5" />
			<ellipse cx="48" cy="17.5" rx="25" ry="6.5" fill="#aab1c4" stroke={INK} strokeWidth="2" />
			{open ? (
				<>
					<ellipse cx="54" cy="18.5" rx="11" ry="3.5" fill={INK} />
					<path
						d="M55 19 62-12l17-6"
						fill="none"
						stroke={INK}
						strokeWidth="10"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M55 19 62-12l17-6"
						fill="none"
						stroke="#fff"
						strokeWidth="5.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path d="m59 1 1.5-6.500M66-13.500l4-1.5" stroke="#ff3b30" strokeWidth="5.5" />
				</>
			) : (
				<path
					d="M39 18.500c0-7 18-7 18 0 0 4-18 4-18 0Zm5-.5c0 1.5 8 1.5 8 0s-8-1.5-8 0Z"
					fill="#f6f8fc"
					fillRule="evenodd"
					stroke={INK}
					strokeWidth="1.8"
				/>
			)}
		</svg>
	);
}
