import { expect, test } from 'vitest';
import { embed, order, readNews } from '@/rooms/arcade/youtube.ts';

const say = (event: string, info: unknown) => readNews(JSON.stringify({ event, info }));

test('reads what the player tells', () => {
	expect(say('onStateChange', 0)).toEqual({ ended: true });
	expect(say('onStateChange', 2)).toEqual({ playing: false });
	expect(
		say('infoDelivery', { playerState: 1, muted: false, currentTime: 3, duration: 59 })
	).toEqual({ playing: true, muted: false, at: 3, length: 59 });
	expect(say('infoDelivery', { currentTime: 4 })).toEqual({ at: 4 });
	expect(say('infoDelivery', { volume: 35 })).toEqual({ volume: 35 });
});

test('ignores what it does not understand', () => {
	for (const data of ['', 'hello', 'null', '3', '{}', undefined, {}])
		expect(readNews(data)).toEqual({});
	expect(say('onStateChange', 3)).toEqual({});
	expect(say('infoDelivery', null)).toEqual({});
});

test('asks for a player without controls that answers to this page', () => {
	const { origin, searchParams } = new URL(embed('abc', 'https://luis.example'));
	expect(origin).toBe('https://www.youtube-nocookie.com');
	expect(searchParams.get('controls')).toBe('0');
	expect(searchParams.get('origin')).toBe('https://luis.example');
	expect(JSON.parse(order('mute'))).toEqual({ event: 'command', func: 'mute', args: [] });
	expect(JSON.parse(order('setVolume', 35))).toMatchObject({ func: 'setVolume', args: [35] });
});
