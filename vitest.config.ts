import { defineConfig } from 'vitest/config';
export default defineConfig({ resolve: { alias: { 'server-only': new URL('./tests/unit/empty.ts', import.meta.url).pathname, '@': new URL('./src', import.meta.url).pathname } } });
