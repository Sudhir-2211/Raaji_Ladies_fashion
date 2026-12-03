import { defineConfig } from '@playwright/test';

const port = Number(process.env.RAAJI_TEST_PORT ?? 31751);
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    channel: process.env.RAAJI_TEST_BROWSER ?? (process.platform === 'win32' ? 'chrome' : undefined),
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ' + port,
    url: baseURL,
    timeout: 45000,
    env: { NEXT_PUBLIC_SUPABASE_URL: '', NEXT_PUBLIC_SUPABASE_ANON_KEY: '' },
  },
});
