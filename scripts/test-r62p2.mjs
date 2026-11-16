import { spawnSync } from 'node:child_process'

if (Number(process.versions.node.split('.')[0]) < 22) {
  throw new Error('P2 acceptance requires Node.js 22+ (Supabase SSR needs native WebSocket support).')
}

// Sequential builds: the payment flags are compile-time inputs, not browser mocks.
for (const scenario of ['unverified', 'verified']) {
  const result = spawnSync(process.execPath, [
    'node_modules/@playwright/test/cli.js', 'test', '--config', 'playwright.r62p2.config.ts', ...process.argv.slice(2),
  ], { stdio: 'inherit', env: { ...process.env, JWAS_PAYMENT_SCENARIO: scenario } })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
