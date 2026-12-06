import { defineConfig, devices } from '@playwright/test';

// UI snapshot capture (not a test suite). Usage, from e2e/:
//   SHOT_LABEL=before npx playwright test -c visual/visual.config.js
// Images land in ../ui-screenshots/<SHOT_LABEL>/. Starts the same demo API + Vite client as the e2e suite.
const channel = process.env.E2E_CHANNEL || 'msedge';

export default defineConfig({
  testDir: '.',
  timeout: 180_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5174', channel },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: [
    {
      command: 'node scripts/e2eServer.js',
      cwd: '../../backend',
      url: 'http://localhost:7000/',
      timeout: 120_000,
      reuseExistingServer: true,
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort',
      cwd: '../../client',
      url: 'http://localhost:5174',
      timeout: 120_000,
      reuseExistingServer: true,
    },
  ],
});
