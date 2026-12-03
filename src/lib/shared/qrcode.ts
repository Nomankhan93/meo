type QrDataUrlOptions = {
  width?: number
  margin?: number
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
  color?: {
    dark?: string
    light?: string
  }
}

export async function generateQrDataUrl(
  value: string,
  options?: QrDataUrlOptions,
) {
  const { default: QRCode } = await import('qrcode')

  return QRCode.toDataURL(value, options)
}

export function membershipQrDataUrl(verifyUrl: string) {
  return generateQrDataUrl(verifyUrl, {
    width: 768,
    margin: 4,
    errorCorrectionLevel: 'H',
    color: { dark: '#111827', light: '#ffffff' },
  })
}
