import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
	resolve: { alias: { '@content': dir('./content'), '@': dir('./src') } },
	test: { include: ['tests/unit/**/*.test.ts'], globals: true }
});
