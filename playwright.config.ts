import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:3100';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	timeout: 20_000,
	workers: process.env.CI ? 2 : 6,
	reporter: [['list']],
	use: { baseURL, trace: 'retain-on-failure', actionTimeout: 5000 },
	webServer: {
		command: 'npm run build && npm run start -- -p 3100',
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	},
	projects: [
		{
			name: 'phone',
			use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }
		},
		{
			name: 'tablet',
			use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 } }
		},
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
		},
		// Headless Safari and Firefox draw on the processor: side by side, their pages drop to a few
		// frames, so they run two at a time.
		{
			name: 'safari',
			workers: 2,
			use: { ...devices['iPhone 15'], viewport: { width: 390, height: 844 } }
		},
		{
			name: 'firefox',
			workers: 2,
			use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } }
		}
	]
});
