import { defineConfig, mergeConfig } from 'vite'
import applicationConfig from '../vite.config.ts'
import { paymentScenario, syntheticPayment } from './fixtures/r62p2-payment.ts'

export default defineConfig(async context => {
  const scenario = paymentScenario()
  // Ignore all dotenv files and inherited public configuration. This applies
  // only to the acceptance build; the application's resolver is unchanged.
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('VITE_') || key.startsWith('SUPABASE_')) delete process.env[key]
  }
  Object.assign(process.env, {
    VITE_SUPABASE_URL: 'http://127.0.0.1:9',
    VITE_SUPABASE_ANON_KEY: 'synthetic-acceptance-only-public-key-not-a-credential',
    VITE_PUBLIC_SITE_URL: 'http://127.0.0.1:3000',
    VITE_MEMBERSHIP_PAYMENT_DETAILS_VERIFIED: scenario === 'verified' ? 'true' : '',
    VITE_MEMBERSHIP_PAYMENT_NETWORK: syntheticPayment.network,
    VITE_MEMBERSHIP_PAYMENT_ACCOUNT_TITLE: syntheticPayment.accountTitle,
    VITE_MEMBERSHIP_PAYMENT_ACCOUNT_NUMBER: syntheticPayment.accountNumber,
    VITE_MEMBERSHIP_PAYMENT_IBAN: '',
    // Even a true QR flag must not expose a QR without a verified account.
    VITE_MEMBERSHIP_PAYMENT_QR_VERIFIED: 'true',
  })
  const base = typeof applicationConfig === 'function' ? await applicationConfig(context) : await applicationConfig
  return mergeConfig(base, { envDir: false })
})
