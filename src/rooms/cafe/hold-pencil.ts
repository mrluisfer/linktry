import { buzz } from '@/lib/haptics.ts';
import { lineOf, touches, type Point, type Tool } from './drawing.ts';

/** In hundredths of the width of the card: between two points of a line, and around the eraser. */
const STEP = 0.5;
const REACH = 3.5;
/** A line with more points goes on in another one: each frame writes again the one that grows. */
const LONG = 300;

/** The points of each line that is on the page. They outlive a card that starts again. */
const lines = new WeakMap<Element, Point[]>();

/** The pencil and the eraser. Each face has its sheet, and each line is a path of it. */
export function holdPencil(sheets: SVGSVGElement[]) {
	let path: SVGPathElement | undefined;
	let points: Point[] = [];
	let last: Point | undefined;
	let frame = 0;

	const paint = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		path?.setAttribute('d', lineOf(points));
	};
	const begin = (sheet: SVGSVGElement, ink: string, from: Point) => {
		path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		path.style.stroke = `var(--${ink})`;
		points = [from];
		lines.set(path, points);
		sheet.append(path);
	};

	return {
		/** Goes over a face, through the points that come after the last ones. */
		draw(face: 0 | 1, tool: Tool, way: Point[]) {
			const sheet = sheets[face]!;
			for (const at of way) {
				const from = last ?? at;
				if (tool === 'eraser') {
					for (const line of [...sheet.children]) {
						if (!touches(lines.get(line) ?? [], from, at, REACH)) continue;
						line.remove();
						buzz(8);
					}
				} else if (!path) begin(sheet, tool, at);
				else if (Math.hypot(at.x - from.x, at.y - from.y) < STEP) continue;
				else {
					points.push(at);
					if (points.length > LONG) {
						paint();
						begin(sheet, tool, at);
					}
				}
				last = at;
			}
			if (path && !frame) frame = requestAnimationFrame(paint);
		},
		/** Off the paper: what comes next is another line. */
		lift() {
			paint();
			path = last = undefined;
		}
	};
}
