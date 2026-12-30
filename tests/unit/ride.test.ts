import { currentStop } from '@/building/ride.ts';

test('picks the last floor above the line where the cabin rides', () => {
	expect(currentStop([0, 800, 1500], 900, false)).toBe(0);
	expect(currentStop([-700, 100, 800], 900, false)).toBe(1);
});

test('stays on a short floor in a tall window', () => {
	expect(currentStop([-900, 14, 475], 1180, false)).toBe(1);
});

test('reaches the last floor at the end of the page even if it is short', () => {
	expect(currentStop([-3000, -400, 700], 1180, true)).toBe(2);
});
