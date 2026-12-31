import saved from '@content/playlist.json' with { type: 'json' };
import { boxOf } from '@/rooms/live/box.ts';
import { playlistSchema, readSong, songIds } from '../../scripts/playlist.ts';

const A = '0BxE4FqsDD1Ot4YuBXwAPp';
const B = '2VEZx7NWsZ1D0eJ4uv5Fym';
const picture = '00001e02b1f8da74f225fa1225cdface';

const pageOf = (entity: object) => {
	const data = { props: { pageProps: { state: { data: { entity } } } } };
	return `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script></html>`;
};
const song = {
	id: A,
	name: ' 505 ',
	artists: [{ name: 'Arctic\u00a0Monkeys' }, { name: 'Someone' }],
	visualIdentity: {
		image: ['00004851b1f8da74f225fa1225cdface', picture].map((name) => ({
			url: `https://image-cdn-ak.spotifycdn.com/image/ab67616d${name}`
		}))
	}
};

test('the box has at least a hundred songs, none of them twice', () => {
	const songs = playlistSchema.parse(saved);
	expect(songs.length).toBeGreaterThanOrEqual(100);
	expect(new Set(songs.map(({ id }) => id)).size).toBe(songs.length);
});

test('finds the songs in the links that Spotify copies, and in the public page', () => {
	const copied = `https://open.spotify.com/track/${A}\nhttps://open.spotify.com/track/${B}?si=abc\n`;
	expect(songIds(`${copied}${copied}`)).toEqual([A, B]);
	expect(songIds(`{"uri":"spotify:track:${B}"},{"uri":"spotify:local:x"}`)).toEqual([B]);
	expect(songIds('nothing here')).toEqual([]);
});

test('reads a song from its public page, and refuses a page of another shape', () => {
	expect(readSong(pageOf(song))).toEqual({
		id: A,
		title: '505',
		artist: 'Arctic Monkeys, Someone',
		cover: `ab67616d${picture}`
	});
	expect(() => readSong('<html></html>')).toThrow();
	expect(() => readSong(pageOf({ ...song, visualIdentity: { image: [] } }))).toThrow();
});

test('records come out at random, and none comes back until all have played', () => {
	const records = Array.from({ length: 40 }, (_, i) => i);
	const take = boxOf(records);
	const rounds = Array.from({ length: 5 }, () => records.map(() => take()));
	expect(new Set(rounds[0]).size).toBe(40);
	expect(rounds[0]).not.toEqual(records);
	const played = rounds.flat();
	expect(played.some((record, i) => record === played[i + 1])).toBe(false);
	// With one record there is nothing to choose.
	const only = boxOf(['a']);
	expect([only(), only(), only()]).toEqual(['a', 'a', 'a']);
});
