// Deliberately fictitious non-bank destination. Never use for a payment.
export const syntheticPayment = {
  network: 'SYNTHETIC NETWORK - DO NOT PAY',
  accountTitle: 'JWAS Synthetic Acceptance Only',
  accountNumber: '246802468024680',
}

export function paymentScenario() {
  const value = process.env.JWAS_PAYMENT_SCENARIO
  if (value !== 'unverified' && value !== 'verified') {
    throw new Error('Run P2 acceptance with npm run test:e2e:r62p2 (isolated synthetic builds).')
  }
  return value
}
