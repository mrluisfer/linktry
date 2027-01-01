'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Sky } from '@/lib/sky.ts';
import styles from './Bench.module.css';

type Entry = { id: string; name: string; group: string };

const WIDTHS = { 'Small phone': 320, Phone: 390, Tablet: 768, Desktop: 1280 } as const;
const ZOOMS = { '1x': 1, '2x': 2, '4x': 4 } as const;
const SKIES = { Day: 'day', Night: 'night' } as const;
/** How much of its way the light has done: see arcAt(). */
const ARCS = { Rising: 0.06, High: 0.5, Setting: 0.94 } as const;

/**
 * A window with one piece inside. It is a page of its own, so at the width of a phone the piece
 * behaves as it does on a phone.
 */
export function Bench({ pieces, shown }: { pieces: Entry[]; shown: Entry }) {
	const frame = useRef<HTMLIFrameElement>(null);
	const [width, setWidth] = useState<number>(WIDTHS.Desktop);
	const [zoom, setZoom] = useState<number>(1);
	const [sky, setSky] = useState<Sky>('day');
	const [arc, setArc] = useState<number>(ARCS.High);

	const dress = () => {
		const page = frame.current?.contentDocument?.documentElement;
		if (!page) return;
		page.dataset.sky = sky;
		page.style.setProperty('--arc', String(arc));
		page.style.zoom = String(zoom);
	};
	// The page inside belongs to nobody's React here: its light and its zoom are set by hand.
	useEffect(dress);

	const groups = Map.groupBy(pieces, ({ group }) => group);
	return (
		<div className={styles.bench}>
			<nav aria-label="Pieces" className={styles.list}>
				<h1>Workshop</h1>
				{[...groups].map(([group, entries]) => (
					<section key={group}>
						<h2>{group}</h2>
						{entries.map(({ id, name }) => (
							<Link
								key={id}
								href={`/workshop?piece=${id}`}
								aria-current={id === shown.id ? 'page' : undefined}
							>
								{name}
							</Link>
						))}
					</section>
				))}
			</nav>
			<main className={styles.stage}>
				<div className={styles.tools}>
					<Choice name="Width" options={WIDTHS} value={width} onChange={setWidth} />
					<Choice name="Zoom" options={ZOOMS} value={zoom} onChange={setZoom} />
					<Choice name="Light" options={SKIES} value={sky} onChange={setSky} />
					<Choice name="Hour" options={ARCS} value={arc} onChange={setArc} />
					<a href={`/workshop/${shown.id}`} target="_blank" rel="noreferrer">
						Open alone
					</a>
				</div>
				<iframe
					ref={frame}
					key={shown.id}
					src={`/workshop/${shown.id}`}
					title={shown.name}
					style={{ width }}
					onLoad={dress}
				/>
			</main>
		</div>
	);
}

function Choice<T extends string | number>({
	name,
	options,
	value,
	onChange
}: {
	name: string;
	options: Record<string, T>;
	value: T;
	onChange: (next: T) => void;
}) {
	return (
		<fieldset className={styles.choice}>
			<legend>{name}</legend>
			{Object.entries(options).map(([label, option]) => (
				<button
					key={label}
					type="button"
					aria-pressed={option === value}
					onClick={() => onChange(option)}
				>
					{label}
				</button>
			))}
		</fieldset>
	);
}
