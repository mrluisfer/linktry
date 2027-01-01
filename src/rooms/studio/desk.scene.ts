import type { Scene } from '@/motion/scene.ts';
import { catLife } from './cat-life.ts';
import { SESSION } from './session.ts';

const PER_LETTER = 0.062;

/** Works on the terminal all day. What was typed goes up and leaves by the top, like in any other. */
const desk: Scene = (root, context) => {
	const { gsap, loop } = context;
	const find = (part: string) => root.querySelector<HTMLElement>(`[data-${part}]`)!;
	const [screen, history, prompt, line] = [
		find('terminal'),
		find('log'),
		find('prompt'),
		find('line')
	];
	const tick = find('tick');
	const start = [...history.childNodes];

	/** There is no scroll: a line that does not fit is gone. */
	const fit = () => {
		while (screen.scrollHeight > screen.clientHeight && history.firstChild) {
			history.firstChild.remove();
		}
	};
	const print = (...parts: (string | Node)[]) => {
		const row = document.createElement('div');
		row.append(...parts);
		history.append(row);
		fit();
	};

	const day = gsap.timeline({ repeat: -1 });
	for (const { type, says, done } of gsap.utils.shuffle([...SESSION]).flat()) {
		const typed = { letters: 0 };
		day
			.call(() => {
				line.textContent = '';
				prompt.hidden = false;
				fit();
			})
			.fromTo(
				typed,
				{ letters: 0 },
				{
					letters: type.length,
					duration: type.length * PER_LETTER,
					ease: `steps(${type.length})`,
					immediateRender: false,
					onUpdate: () => {
						const now = type.slice(0, Math.round(typed.letters));
						// Between one letter and the next there are several frames.
						if (line.textContent === now) return;
						line.textContent = now;
						fit();
					}
				},
				'+=0.5'
			)
			// Enter: the command joins the history, and the prompt waits for the answer.
			.call(
				() => {
					line.textContent = type;
					const ran = [prompt, line].map((part) => part.cloneNode(true));
					line.textContent = '';
					prompt.hidden = true;
					print(...ran);
				},
				[],
				'+=0.35'
			)
			.call(
				() => {
					if (done) print(tick.cloneNode(true), ` ${says}`);
					else if (says) print(says);
				},
				[],
				'+=0.45'
			)
			.to({}, { duration: 0.4 });
	}
	loop(day);
	const leaveCat = catLife(find('cat'), context);

	return () => {
		leaveCat();
		history.replaceChildren(...start);
		prompt.hidden = false;
		line.textContent = '';
	};
};

export default desk;
