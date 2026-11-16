import { defineConfig, devices } from '@playwright/test'
import { paymentScenario } from './e2e/fixtures/r62p2-payment'

const scenario = paymentScenario()
if (process.env.E2E_BASE_URL) throw new Error('P2 synthetic acceptance cannot use E2E_BASE_URL.')

export default defineConfig({
  testDir: './e2e', testMatch: 'r62p2-readonly.spec.ts',
  timeout: 90000, workers: 1, retries: 0, reporter: 'list',
  outputDir: `test-results/r62p2-${scenario}`,
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:3000', serviceWorkers: 'block', trace: 'off', screenshot: 'off', video: 'off' },
  webServer: {
    command: 'npx vite build --config e2e/r62p2.vite.config.ts && npx vite preview --config e2e/r62p2.vite.config.ts --host 127.0.0.1 --port 3000 --strictPort',
    url: 'http://127.0.0.1:3000', reuseExistingServer: false, timeout: 120000,
  },
})
