/**
 * Builds the web fonts with only the characters this site uses.
 * Run `npm run fonts` after adding a new Japanese word or symbol.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FAMILIES = {
	'dela-gothic-one.woff2': 'Dela+Gothic+One',
	'dot-gothic-16.woff2': 'DotGothic16',
	'zen-kaku-gothic-new-700.woff2': 'Zen+Kaku+Gothic+New:wght@700',
	'zen-kaku-gothic-new-900.woff2': 'Zen+Kaku+Gothic+New:wght@900'
};
const CHROME =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36';
const OUT = 'src/fonts';

/** The letters that names of songs and of bands use. In any other script, they get the font of the system. */
const EUROPEAN = 'àâãäåæçèêëìîïòôõöøœùûýÿßÀÂÃÄÅÆÇÈÊËÌÎÏÒÔÕÖØŒÙÛÝ’‘“”–—…·';

/** Printable ASCII, European letters and every other character found in the source of `dirs`. */
export function charactersIn(...dirs: string[]): Set<string> {
	const found = new Set(`áéíóúñüÁÉÍÓÚÑÜ¿¡${EUROPEAN}`);
	for (let code = 0x20; code < 0x7f; code++) found.add(String.fromCharCode(code));
	for (const dir of dirs) {
		if (!existsSync(dir)) continue;
		for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
			if (!/\.(tsx?|json)$/.test(file) || file === 'playlist.json') continue;
			for (const char of readFileSync(join(dir, file), 'utf8'))
				if (char > '\u007f') found.add(char);
		}
	}
	return found;
}

async function download(url: string): Promise<Response> {
	const response = await fetch(url, { headers: { 'User-Agent': CHROME } });
	if (!response.ok) throw new Error(`${response.status} ${url}`);
	return response;
}

async function main() {
	const glyphs = [...charactersIn('content', 'src')].sort().join('');
	mkdirSync(OUT, { recursive: true });
	for (const [file, family] of Object.entries(FAMILIES)) {
		const query = `family=${family}&text=${encodeURIComponent(glyphs)}`;
		const css = await (await download(`https://fonts.googleapis.com/css2?${query}`)).text();
		const url = css.match(/url\((https:[^)]+)\) format\('woff2'\)/)?.[1];
		if (!url) throw new Error(`No woff2 for ${family}`);
		const font = Buffer.from(await (await download(url)).arrayBuffer());
		writeFileSync(join(OUT, file), font);
		console.log(`${file} ${(font.length / 1024).toFixed(1)} KB`);
	}
	writeFileSync(join(OUT, 'glyphs.txt'), glyphs);
}

if (import.meta.main) await main();
