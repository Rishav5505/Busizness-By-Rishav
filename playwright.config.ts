import { defineConfig } from '@playwright/test';
/** Needs a running site (npm run build && npm start) with ADMIN_EMAIL and ADMIN_PASSWORD set to a working login. Use a test database: these tests write to it. */
export default defineConfig({ testDir: 'tests/site', workers: 1, timeout: 60_000, use: { baseURL: process.env.TEST_URL ?? 'http://localhost:3000', launchOptions: { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }, reducedMotion: 'reduce' } });
