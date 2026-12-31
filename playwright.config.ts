import { defineConfig } from '@playwright/test';

// Against a real Musa: it has to be running (tools/verificacion/levantar.sh
// in its repository). Uses the Chrome installed.
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: { baseURL: 'http://localhost:4300', channel: 'chrome', locale: 'es-MX', viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
  webServer: { command: 'npm start', url: 'http://localhost:4300', reuseExistingServer: true, timeout: 120_000 }
});
