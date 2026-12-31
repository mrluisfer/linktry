let audio: AudioContext | undefined;
let until = 0;
let rest: ReturnType<typeof setTimeout> | undefined;

/**
 * The sound card of the page, awake for some seconds. Every voice in the building shares it, and it
 * rests when the last one is done. Browsers only let a page make noise after a click, so the first
 * time this goes inside one.
 */
export function speaker(seconds: number): AudioContext | undefined {
	if (!('AudioContext' in window)) return;
	audio ??= new AudioContext();
	void audio.resume();
	const now = performance.now();
	until = Math.max(until, now + seconds * 1000);
	clearTimeout(rest);
	rest = setTimeout(() => void audio?.suspend(), until - now);
	return audio;
}
