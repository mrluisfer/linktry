import { expect, test } from 'vitest';
import { site } from '@content/site.ts';
import { stroke, write } from '@/building/brush.ts';

const numbers = (path: string) => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test('the brush knows how to write the name of the sign', () => {
	const letters = write(site.kana.replaceAll('・', ''));
	expect(letters).toHaveLength([...site.kana].length - 1);
	for (const { ink } of letters) {
		expect(ink).toMatch(/^M.*Z$/);
		expect(ink).not.toMatch(/NaN|undefined/);
		// Each letter stays in its square, but for what the brush is wide.
		expect(Math.min(...numbers(ink))).toBeGreaterThan(-12);
		expect(Math.max(...numbers(ink))).toBeLessThan(112);
	}
});

test('a letter it has not learned stops the build, and says which', () => {
	expect(() => write('ルn')).toThrow(/n$/);
});

test('a stroke is as wide as the hand presses', () => {
	const [thin, thick] = [4, 20].map((wide) => {
		const ys = numbers(
			stroke([
				[0, 50, wide],
				[50, 50, wide],
				[100, 50, wide]
			])
		).filter((_, i) => i % 2);
		return Math.max(...ys) - Math.min(...ys);
	});
	expect(thin).toBeCloseTo(4, 0);
	expect(thick).toBeCloseTo(20, 0);
});
