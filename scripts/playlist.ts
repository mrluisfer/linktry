/**
 * Fills the box of records of the club, `content/playlist.json`: the name of each song, who plays it and
 * which is its cover. It reads the public pages that Spotify gives to whoever shows a song on a site, so
 * it needs no key.
 *
 * - `npm run playlist` takes the first hundred of the playlist in `music`: its public page has no more.
 * - `npm run playlist -- songs.txt` takes all of them from a text with their links. In the Spotify app for
 *   computers, open the playlist, press Ctrl+A and Ctrl+C, and paste it in a file.
 *
 * The songs that were already in the box are not asked for again.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import { site } from '../content/site.ts';

const OUT = 'content/playlist.json';
/** More would weigh too much on whoever visits. Out of a longer list, some at random. */
const MOST = 600;
const AT_ONCE = 4;

const text = z
	.string()
	.trim()
	.min(1)
	.transform((words) => words.replace(/\s+/g, ' '));
const songSchema = z.object({
	id: z.string().regex(/^\w{22}$/),
	title: text,
	artist: text,
	/** The name of the picture, 300 px wide, at i.scdn.co/image/ */
	cover: z.string().regex(/^ab67616d00001e02[0-9a-f]{24}$/)
});
export const playlistSchema = z.array(songSchema).min(1).max(MOST);
export type Song = z.infer<typeof songSchema>;

/** What the public page of a song carries inside. Spotify does not promise its shape. */
const pageSchema = z.object({
	props: z.object({
		pageProps: z.object({
			state: z.object({
				data: z.object({
					entity: z.object({
						id: z.string(),
						name: z.string(),
						artists: z.array(z.object({ name: z.string() })).min(1),
						visualIdentity: z.object({ image: z.array(z.object({ url: z.string() })) })
					})
				})
			})
		})
	})
});

/** The songs that a text names, by link or by code, each one once and in order. */
export function songIds(words: string): string[] {
	return [...new Set([...words.matchAll(/\btrack[/:](\w{22})\b/g)].map(([, id]) => id!))];
}

export function readSong(page: string): Song {
	const inside = page.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1] ?? '';
	const { id, name, artists, visualIdentity } = pageSchema.parse(JSON.parse(inside)).props.pageProps
		.state.data.entity;
	return songSchema.parse({
		id,
		title: name,
		artist: artists.map((artist) => artist.name).join(', '),
		cover: visualIdentity.image
			.map(({ url }) => url.split('/').at(-1)!)
			.find((picture) => picture.startsWith('ab67616d00001e02'))
	});
}

async function read(url: string): Promise<string> {
	const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
	if (!response.ok) throw new Error(`${response.status} ${url}`);
	return response.text();
}

async function main([file]: string[]) {
	const playlist = new URL(site.music.url).pathname.split('/').at(-1);
	const list = file
		? readFileSync(file, 'utf8')
		: await read(`https://open.spotify.com/embed/playlist/${playlist}`);
	const all = songIds(list);
	if (all.length === 0) throw new Error(`No links to songs in ${file ?? 'the public page'}`);
	const lucky = new Set(
		all
			.map((id) => ({ id, at: Math.random() }))
			.sort((a, b) => a.at - b.at)
			.slice(0, MOST)
			.map(({ id }) => id)
	);
	const ids = all.filter((id) => lucky.has(id));

	const saved: Song[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
	const box = new Map(saved.map((song) => [song.id, song]));
	const missing = ids.filter((id) => !box.has(id));
	const failed: string[] = [];
	const line = missing.values();
	await Promise.all(
		Array.from({ length: AT_ONCE }, async () => {
			for (const id of line) {
				try {
					box.set(id, readSong(await read(`https://open.spotify.com/embed/track/${id}`)));
				} catch (error) {
					failed.push(`${id}: ${error instanceof Error ? error.message.slice(0, 80) : error}`);
				}
			}
		})
	);

	const songs = playlistSchema.parse(ids.flatMap((id) => box.get(id) ?? []));
	// One song on each line, so a change in the playlist is easy to read.
	writeFileSync(OUT, `[\n${songs.map((song) => `\t${JSON.stringify(song)}`).join(',\n')}\n]\n`);
	console.log(`${songs.length} songs in ${OUT}, out of ${all.length}; ${missing.length} were new`);
	if (failed.length > 0) {
		console.error(`${failed.length} could not be read. Run it again to try only those:`);
		for (const problem of failed) console.error(`  ${problem}`);
	}
}

if (import.meta.main) await main(process.argv.slice(2));
