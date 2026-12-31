/**
 * The voice of the cat, made on the spot: there is no recording to download. A meow is a buzz, like
 * vocal cords make, through three filters that open and close as a mouth does.
 */
type Curve = readonly number[];
interface Meow {
	/** Of the cords, in hertz, along the meow. */
	pitch: Curve;
	seconds: number;
	volume: number;
}

export const CRIES = {
	/** Half asleep: short, and it goes up like a question. */
	peek: { pitch: [430, 520, 640, 760], seconds: 0.42, volume: 0.5 },
	/** Long, and it falls: a complaint. */
	glare: { pitch: [520, 760, 720, 640, 520, 390], seconds: 0.95, volume: 0.75 }
} satisfies Record<string, Meow>;

const LIPS: { hertz: Curve; width: number; volume: number }[] = [
	{ hertz: [480, 1150, 1250, 1050, 620], width: 4, volume: 1 },
	{ hertz: [2500, 2500, 2100, 1700, 1100], width: 7, volume: 0.6 },
	{ hertz: [3900, 3900, 3700, 3500, 3300], width: 9, volume: 0.22 }
];

export function meow(audio: BaseAudioContext, { pitch, seconds, volume }: Meow): void {
	const start = audio.currentTime + 0.02;
	const cords = new OscillatorNode(audio, { type: 'sawtooth' });
	cords.frequency.setValueCurveAtTime(new Float32Array(pitch), start, seconds);
	const tremble = new OscillatorNode(audio, { frequency: 7 });
	const trembling = new GainNode(audio, { gain: 9 });
	const breath = new GainNode(audio, { gain: 0 });
	const loudness = [0, 0.55, 1, 0.95, 0.75, 0.4, 0].map((value) => value * volume);
	breath.gain.setValueCurveAtTime(new Float32Array(loudness), start, seconds);

	tremble.connect(trembling).connect(cords.frequency);
	for (const { hertz, width, volume } of LIPS) {
		const lip = new BiquadFilterNode(audio, { type: 'bandpass', Q: width });
		lip.frequency.setValueCurveAtTime(new Float32Array(hertz), start, seconds);
		cords
			.connect(lip)
			.connect(new GainNode(audio, { gain: volume }))
			.connect(breath);
	}
	breath.connect(audio.destination);
	for (const source of [cords, tremble]) {
		source.start(start);
		source.stop(start + seconds);
	}
}

/** Only air between the teeth. */
export function hiss(audio: BaseAudioContext): void {
	const seconds = 0.8;
	const start = audio.currentTime + 0.02;
	const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
	const samples = buffer.getChannelData(0);
	for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
	const air = new AudioBufferSourceNode(audio, { buffer });
	const teeth = new BiquadFilterNode(audio, { type: 'bandpass', frequency: 5200, Q: 0.8 });
	const throat = new BiquadFilterNode(audio, { type: 'highpass', frequency: 1700 });
	const breath = new GainNode(audio, { gain: 0 });
	const loudness = new Float32Array([0, 0.34, 0.3, 0.26, 0.2, 0.1, 0]);
	breath.gain.setValueCurveAtTime(loudness, start, seconds - 0.02);
	air.connect(throat).connect(teeth).connect(breath).connect(audio.destination);
	air.start(start);
}

let audio: AudioContext | undefined;
let silence: ReturnType<typeof setTimeout> | undefined;

/** Browsers only let a page speak after a click, so this goes inside one. */
export function cry(mood: 'peek' | 'glare' | 'hiss'): void {
	if (!('AudioContext' in window)) return;
	audio ??= new AudioContext();
	void audio.resume();
	if (mood === 'hiss') hiss(audio);
	else meow(audio, CRIES[mood]);
	// The sound card rests as soon as he does.
	clearTimeout(silence);
	silence = setTimeout(() => void audio?.suspend(), 1500);
}
