import { defineConfig, devices } from '@playwright/test';

// Runs the e2e suite on its own throwaway stack (in-memory DB API on :7001, client on :5175),
// so it never touches the developer's running servers or their demo-login rate limit.
const channel = process.env.E2E_CHANNEL || 'msedge';

export default defineConfig({
  testDir: '../tests',
  timeout: 60_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5175', channel },
  projects: [
    { name: 'desktop', testIgnore: /mobile.spec.js/, use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', testMatch: /mobile.spec.js/, use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: [
    {
      command: 'node scripts/e2eServer.js',
      cwd: '../../backend',
      env: { PORT: '7001' },
      url: 'http://localhost:7001/',
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5175 --strictPort',
      cwd: '../../client',
      env: { VITE_API_URL: 'http://localhost:7001/api', VITE_SOCKET_URL: 'http://localhost:7001' },
      url: 'http://localhost:5175',
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
});
