import { readFileSync } from 'node:fs';
import { charactersIn } from '../../scripts/subset-fonts.ts';

test('every character used in the site is in the subset fonts', () => {
	const glyphs = readFileSync('src/fonts/glyphs.txt', 'utf8');
	const missing = [...charactersIn('content', 'src')].filter((c) => !glyphs.includes(c));
	expect(missing, 'run npm run fonts').toEqual([]);
});
