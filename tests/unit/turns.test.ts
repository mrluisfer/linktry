import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const WAITS = { first: [10, 10], again: [30, 30] } as const;
const FRAME = 1000 / 60;

let waitTurn: typeof import('@/building/turns.ts').waitTurn;

beforeEach(async () => {
	vi.useFakeTimers({ toFake: ['performance'] });
	vi.stubGlobal('location', { search: '' });
	// Each test has a sky of its own.
	vi.resetModules();
	({ waitTurn } = await import('@/building/turns.ts'));
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

type Turn = ReturnType<typeof waitTurn>;

/** Asks on every frame for some seconds, and says when it got the turn. */
function ask(turn: Turn, seconds: number, ready = true) {
	for (let time = 0; time < seconds; time += FRAME / 1000) {
		vi.advanceTimersByTime(FRAME);
		if (turn.take(1, ready)) return time;
	}
	return undefined;
}

test('it comes after its wait, and not before', () => {
	const turn = waitTurn('one', WAITS);
	expect(ask(turn, 9.5)).toBeUndefined();
	expect(ask(turn, 1)).toBeDefined();
});

test('while one flies the other waits, and the sky rests in between', () => {
	const [one, two] = [waitTurn('one', WAITS), waitTurn('two', WAITS)];
	expect(ask(one, 20)).toBeDefined();
	expect(ask(two, 60)).toBeUndefined();
	one.leave();
	expect(ask(two, 11)).toBeUndefined();
	expect(ask(two, 2)).toBeDefined();
	expect(ask(one, 60)).toBeUndefined();
});

test('only who has the turn can give it back', () => {
	const [one, two] = [waitTurn('one', WAITS), waitTurn('two', WAITS)];
	expect(ask(one, 20)).toBeDefined();
	two.leave();
	expect(ask(two, 60)).toBeUndefined();
});

test('who is not ready leaves the turn for the others', () => {
	const [one, two] = [waitTurn('one', WAITS), waitTurn('two', WAITS)];
	expect(ask(one, 20, false)).toBeUndefined();
	expect(ask(two, 5)).toBeDefined();
});

test('nobody comes until the sky has been on screen for a while', () => {
	const turn = waitTurn('one', WAITS);
	// Back at the top after a long walk down the building.
	vi.advanceTimersByTime(60_000);
	expect(ask(turn, 1.4)).toBeUndefined();
	expect(ask(turn, 4)).toBeDefined();
});

test('its name in the address sends it without the wait', () => {
	vi.stubGlobal('location', { search: '?two&one' });
	expect(ask(waitTurn('one', WAITS), 6)).toBeDefined();
});
