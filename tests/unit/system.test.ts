import { systemOf } from '../../src/rooms/studio/system.ts';

const AGENTS = {
	windows:
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/149.0 Safari/537.36',
	android:
		'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/149.0 Mobile Safari/537.36',
	linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0',
	mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15',
	iphone:
		'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
	ipad: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
};

test.each(['windows', 'android', 'linux'] as const)('%s gets the window of Windows', (name) => {
	expect(systemOf(AGENTS[name])).toBe('windows');
});

test.each(['mac', 'iphone', 'ipad'] as const)('%s gets the window of a Mac', (name) => {
	expect(systemOf(AGENTS[name])).toBe('mac');
});
