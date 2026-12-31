/** Talks to a YouTube player by messages: the same ones its script would send, without the script. */
export const YOUTUBE = 'https://www.youtube-nocookie.com';

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

/** What the player tells. Each message brings only what changed. */
export type News = {
	ended?: boolean;
	playing?: boolean;
	muted?: boolean;
	/** From 0 to 100. */
	volume?: number;
	/** In seconds. */
	at?: number;
	length?: number;
};

/** The player without its own controls, notes on the picture or videos of other people. */
export function embed(id: string, origin: string): string {
	const options = new URLSearchParams({
		autoplay: '1',
		controls: '0',
		rel: '0',
		iv_load_policy: '3',
		playsinline: '1',
		enablejsapi: '1',
		origin
	});
	return `${YOUTUBE}/embed/${id}?${options}`;
}

export const HELLO = JSON.stringify({ event: 'listening', id: 'video', channel: 'widget' });
export type Order = 'playVideo' | 'pauseVideo' | 'mute' | 'unMute' | 'setVolume';
export const order = (func: Order, ...args: number[]) =>
	JSON.stringify({ event: 'command', func, args });

export function readNews(data: unknown): News {
	let message: { event?: string; info?: unknown } | null;
	try {
		message = JSON.parse(String(data)) as typeof message;
	} catch {
		return {};
	}
	const { event, info } = message ?? {};
	if (event === 'onStateChange') return readState(info);
	if (!info || typeof info !== 'object') return {};
	const { playerState, muted, volume, currentTime, duration } = info as Record<string, unknown>;
	return {
		...readState(playerState),
		...(typeof muted === 'boolean' && { muted }),
		...(typeof volume === 'number' && { volume }),
		...(typeof currentTime === 'number' && { at: currentTime }),
		...(typeof duration === 'number' && duration > 0 && { length: duration })
	};
}

function readState(state: unknown): News {
	if (state === ENDED) return { ended: true };
	if (state === PLAYING) return { playing: true };
	if (state === PAUSED) return { playing: false };
	return {};
}
