/** Presentation identity only. Legacy IDs, URLs, storage keys and APIs stay stable. */
export const BRAND = {
  name: 'Pakistan Meo Ittehad',
  shortName: 'Meo Ittehad',
  tagline: 'Ittehad · Khidmat · Waqar',
  localizedName: {
    en: 'Pakistan Meo Ittehad',
    ur: 'پاکستان میؤ اتحاد',
    sd: 'پاڪستان ميئو اتحاد',
  },
} as const

export const BRAND_METADATA = {
  title: `${BRAND.name} | Member & Programs Portal`,
  description: `${BRAND.name} membership registration, admin approval, QR verification, digital ID card and member-verified education, health, welfare and employment support platform.`,
  socialTitle: `${BRAND.name} Member & Programs Portal`,
  socialDescription: `Register, verify and access ${BRAND.name} digital membership, education, health, welfare and employment support programs.`,
}

// Only organization-owned CMS prose uses this presentation adapter. Stored text,
// historical records, member names, URLs and issued identifiers are not rewritten.
// Former identities (JWAS / JAS) are mapped to the current brand at display time,
// while issued identifiers such as JAS-2026-10001 are preserved verbatim.
export function organizationDisplayText(value: string) {
  return value
    .replace(/\bJatt Welfare Alliance Sindh\b/g, BRAND.name)
    .replace(/\bJatt Alliance Sindh\b/g, BRAND.name)
    .replace(/جٹ ویلفیئر الائنس سندھ/g, BRAND.localizedName.ur)
    .replace(/جٹ الائنس سندھ/g, BRAND.localizedName.ur)
    .replace(/جٽ ويلفيئر الائنس سنڌ/g, BRAND.localizedName.sd)
    .replace(/جٽ الائنس سنڌ/g, BRAND.localizedName.sd)
    .replace(/\bJWAS\b(?![-_])/g, BRAND.shortName)
    .replace(/\bJAS\b(?![-_])/g, BRAND.shortName)
}
