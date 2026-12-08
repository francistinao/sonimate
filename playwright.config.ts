import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  projects: [
    {
      name: 'react',
      testMatch: 'react-*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5174',
        launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
      },
    },
    {
      name: 'vue',
      testMatch: 'vue-*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5176',
        launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
      },
    },
    {
      name: 'vanilla',
      testMatch: 'vanilla-*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5177',
        launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
      },
    },
    {
      name: 'sound-lab',
      testMatch: 'sound-lab.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5175' },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter playground-react dev --port 5174 --strictPort',
      url: 'http://localhost:5174',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter playground-vue dev --port 5176 --strictPort',
      url: 'http://localhost:5176',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter playground-vanilla dev --port 5177 --strictPort',
      url: 'http://localhost:5177',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter sound-lab dev --port 5175 --strictPort',
      url: 'http://localhost:5175',
      reuseExistingServer: false,
    },
  ],
});
