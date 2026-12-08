import { defineConfig, devices } from '@playwright/test';

const frameworks = [
  { name: 'react', testMatch: 'react-*.spec.ts', port: 5174 },
  { name: 'vue', testMatch: 'vue-*.spec.ts', port: 5176 },
  { name: 'vanilla', testMatch: 'vanilla-*.spec.ts', port: 5177 },
  { name: 'svelte', testMatch: 'svelte-*.spec.ts', port: 5178 },
  { name: 'solid', testMatch: 'solid-*.spec.ts', port: 5179 },
];

const browsers = [
  {
    suffix: '',
    use: {
      ...devices['Desktop Chrome'],
      launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
    },
  },
  {
    suffix: '-firefox',
    use: {
      ...devices['Desktop Firefox'],
      launchOptions: { firefoxUserPrefs: { 'media.autoplay.default': 0 } },
    },
  },
  { suffix: '-webkit', use: devices['Desktop Safari'] },
];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  projects: [
    ...frameworks.flatMap(({ name, testMatch, port }) =>
      browsers.map(({ suffix, use }) => ({
        name: `${name}${suffix}`,
        testMatch,
        use: { ...use, baseURL: `http://localhost:${port}` },
      })),
    ),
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
      command: 'pnpm --filter playground-svelte dev --port 5178 --strictPort',
      url: 'http://localhost:5178',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter playground-solid dev --port 5179 --strictPort',
      url: 'http://localhost:5179',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter sound-lab dev --port 5175 --strictPort',
      url: 'http://localhost:5175',
      reuseExistingServer: false,
    },
  ],
});
