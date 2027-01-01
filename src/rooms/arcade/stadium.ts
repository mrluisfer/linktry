import { speaker } from '@/lib/speaker.ts';
import { onSoundChange, readGain } from '@/motion/preferences.ts';
import { celebrations } from './celebration.ts';

const KICKS = ['kick-1.wav', 'kick-2.wav', 'kick-3.wav'];
/** What a shot needs at once. */
const SHORT = [...KICKS, 'catch.wav'];
/** What only whoever plays downloads. */
const LONG = ['crowd.aac', 'cheer.aac', 'voice.aac', 'siu.aac'];

/** The murmur goes round between these seconds, where one lap meets the next. */
const LAP = { loop: true, loopStart: 0.15, loopEnd: 8.15 };
const MURMUR = 0.32;
/** In seconds: the crowd stays this long after the last shot, and takes this long to go quiet. */
const STAYS = 9;
const LEAVES = 2.5;
/** The commentator shouts the first goal and then one of every so many, or he would tire anyone. */
const SHOUTS_EVERY = 4;
/** A post is a tube: notes that do not belong together, in hertz, and how long each one rings. */
const TUBE = [
	[540, 0.7],
	[1275, 0.45],
	[2210, 0.3],
	[3480, 0.16]
] as const;

export interface Stadium {
	/** A shot of the visitor, from 0, a touch, to 1, as hard as it gets. It is what wakes the stadium. */
	kick(strength: number): void;
	/** The keeper gives the ball back: nobody has played, so the crowd does not stay for it. */
	giveBack(strength: number): void;
	bounce(strength: number): void;
	post(strength: number): void;
	/** The ball ends in the gloves of the keeper, or against them. */
	save(): void;
	pickUp(): void;
	goal(goals: number): void;
	/** Whether anyone is looking: without them, there is no crowd. */
	setOpen(open: boolean): void;
	close(): void;
}

/**
 * The sound of the pitch. It never starts on its own: it answers to the visitor's shots, and it is theirs for a
 * while. Once they leave, for another room, tab or window, nothing sounds until they shoot again.
 */
export function openStadium(pitch: HTMLElement): Stadium {
	const recordings = new Map<string, AudioBuffer>();
	const asked = new Set<string>();
	const celebrate = celebrations();
	let open = false;
	/** Someone has just played. */
	let playing = false;
	let hall: GainNode | undefined;
	let murmur: { source: AudioBufferSourceNode; volume: GainNode } | undefined;
	let leaving: ReturnType<typeof setTimeout> | undefined;

	/** A ball may still be flying when its room is already out of sight. */
	const isHeard = () =>
		playing && readGain() > 0 && !document.hidden && !pitch.hasAttribute('data-away');

	const load = async (file: string) => {
		if (asked.has(file)) return;
		asked.add(file);
		try {
			const bytes = await (await fetch(`/sounds/${file}`)).arrayBuffer();
			// This one needs no click to work, and never sounds.
			const reader = new OfflineAudioContext(1, 1, 44_100);
			recordings.set(file, await reader.decodeAudioData(bytes));
		} catch {
			// Without a connection the match goes on in silence, and the next shot tries again.
			asked.delete(file);
		}
	};
	const prepare = (files: string[]) => (readGain() > 0 ? Promise.all(files.map(load)) : undefined);

	/** Everything goes through the hall, so one hand can turn it down, and nothing gets too loud. */
	const enter = (seconds: number) => {
		const audio = speaker(seconds);
		if (!audio) return;
		if (!hall) {
			hall = new GainNode(audio);
			hall
				.connect(new DynamicsCompressorNode(audio, { threshold: -14 }))
				.connect(audio.destination);
		}
		hall.gain.cancelScheduledValues(audio.currentTime);
		hall.gain.setTargetAtTime(readGain(), audio.currentTime, 0.01);
		return { audio, hall };
	};

	const play = (file: string, volume: number, { rate = 1, delay = 0 } = {}) => {
		const buffer = recordings.get(file);
		if (!buffer || !isHeard()) return;
		const room = enter(delay + buffer.duration / rate + 0.3);
		if (!room) return;
		const source = new AudioBufferSourceNode(room.audio, { buffer, playbackRate: rate });
		source.connect(new GainNode(room.audio, { gain: volume })).connect(room.hall);
		source.start(room.audio.currentTime + delay);
	};

	const empty = (seconds: number) => {
		clearTimeout(leaving);
		if (!murmur) return;
		const { source, volume } = murmur;
		murmur = undefined;
		const now = source.context.currentTime;
		volume.gain.cancelScheduledValues(now);
		volume.gain.setTargetAtTime(0, now, seconds / 4);
		source.stop(now + seconds);
	};

	const leave = (seconds: number) => {
		playing = false;
		empty(seconds);
	};
	/** Nobody is here any more: what was sounding goes quiet too. */
	const hush = () => {
		leave(0.4);
		hall?.gain.setTargetAtTime(0, hall.context.currentTime, 0.12);
	};

	/** The crowd comes in with the first shot, stays while there are more, and leaves on its own. */
	const gather = async () => {
		playing = true;
		clearTimeout(leaving);
		leaving = setTimeout(leave, STAYS * 1000, LEAVES);
		await prepare(LONG);
		// It may have taken so long that they are not playing now.
		const buffer = recordings.get('crowd.aac');
		if (!open || !buffer || !isHeard()) return;
		const room = enter(STAYS + LEAVES + 0.5);
		if (!room || murmur) return;
		const source = new AudioBufferSourceNode(room.audio, { buffer, ...LAP });
		const volume = new GainNode(room.audio, { gain: 0 });
		volume.gain.setTargetAtTime(MURMUR, room.audio.currentTime, 0.6);
		source.connect(volume).connect(room.hall);
		source.start(0, LAP.loopStart + Math.random() * (LAP.loopEnd - LAP.loopStart));
		murmur = { source, volume };
	};

	/** Something almost happened, and everyone saw it. */
	const swell = (times: number) => {
		if (!murmur) return;
		const { gain } = murmur.volume;
		const now = murmur.source.context.currentTime;
		gain.cancelScheduledValues(now);
		gain.setTargetAtTime(MURMUR * times, now, 0.09);
		gain.setTargetAtTime(MURMUR, now + 0.55, 0.7);
	};

	const strike = (volume: number, rate: number) => {
		const file = KICKS[Math.floor(Math.random() * KICKS.length)]!;
		// No two kicks sound the same.
		play(file, volume, { rate: rate * (0.95 + Math.random() * 0.1) });
	};

	void prepare(SHORT);
	const forget = onSoundChange(() => {
		if (readGain() > 0) {
			// The crowd is what tells how loud it is.
			enter(STAYS);
			void prepare(SHORT);
			void gather();
			return;
		}
		leave(0.1);
		hall?.gain.setTargetAtTime(0, hall.context.currentTime, 0.02);
	});
	// Another window, or a video inside of this one.
	addEventListener('blur', hush);

	const shot = (strength: number) => strike(0.45 + strength * 0.5, 0.94 + strength * 0.12);
	return {
		kick(strength) {
			void gather();
			shot(strength);
		},
		giveBack: shot,
		bounce: (strength) => strike(0.1 + strength * 0.25, 0.8),
		post(strength) {
			strike(0.2 + strength * 0.3, 0.9);
			swell(2);
			const room = isHeard() && enter(1);
			if (!room) return;
			const now = room.audio.currentTime;
			for (const [frequency, seconds] of TUBE) {
				const note = new OscillatorNode(room.audio, { frequency });
				const ring = new GainNode(room.audio, { gain: 0.04 + strength * 0.07 });
				ring.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
				note.connect(ring).connect(room.hall);
				note.start(now);
				note.stop(now + seconds);
			}
		},
		save() {
			play('catch.wav', 0.85);
			swell(1.8);
		},
		pickUp: () => play('catch.wav', 0.35),
		goal(goals) {
			play('cheer.aac', 0.66);
			// Only a goal that can be heard uses up the luck, and two people never shout at once.
			if (isHeard() && recordings.has('siu.aac') && celebrate())
				play('siu.aac', 0.7, { delay: 0.25 });
			else if (goals % SHOUTS_EVERY === 1) play('voice.aac', 0.5, { delay: 0.2 });
		},
		setOpen(next) {
			open = next;
			if (!open) hush();
		},
		close() {
			forget();
			removeEventListener('blur', hush);
			leave(0.1);
			hall?.disconnect();
			hall = undefined;
		}
	};
}
