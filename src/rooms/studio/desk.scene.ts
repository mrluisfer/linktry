import type { Scene } from '@/motion/scene.ts';

const LINES = [
	{ text: 'git commit -m "feat: say hi"' },
	{ text: 'git push origin main', shipped: true },
	{ text: 'nvim ~/ideas/next.md' }
];
const PER_LETTER = 0.062;

/** Types the same three lines all day. */
const desk: Scene = (root, { gsap, loop }) => {
	const line = root.querySelector('[data-line]')!;
	const shipped = root.querySelector('[data-shipped]')!;
	const day = gsap.timeline({ repeat: -1 });

	for (const { text, shipped: ships } of LINES) {
		const typed = { letters: 0 };
		day
			.set(shipped, { display: 'none', immediateRender: false })
			.fromTo(
				typed,
				{ letters: 0 },
				{
					letters: text.length,
					duration: text.length * PER_LETTER,
					ease: `steps(${text.length})`,
					immediateRender: false,
					onUpdate: () => {
						line.textContent = `~ ❯ ${text.slice(0, Math.round(typed.letters))}`;
					}
				}
			)
			.set(shipped, { display: ships ? 'inline' : 'none' }, '+=0.9')
			.to({}, { duration: ships ? 1.3 : 0.5 });
	}
	loop(day);
};

export default desk;
