import { defineConfig, devices } from '@playwright/test'

const DEFAULT_BASE_URL = 'https://delevinahse-debug.github.io/habit-tracker/'

function withTrailingSlash(value: string): string {
  return value.endsWith('/') ? value : `${value}/`
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: withTrailingSlash(process.env.BASE_URL ?? DEFAULT_BASE_URL),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
