import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MembershipCard, membershipPngOptions, type MembershipCardMember } from './MembershipCard'

// Rendering supplied card data must not require a live database connection.
vi.mock('../lib/supabase/client', () => ({ supabase: {} }))

const member: MembershipCardMember = {
  id: 'test-member', member_no: 'JAS-2026-1234', full_name: 'Example Member',
  father_name: 'Example Father', cnic: '4440412345678', mobile: '923001234567',
  district: 'Umerkot', taluka: 'Kunri', profession: 'Teacher', caste_branch: null,
  photo_url: null, status: 'approved', approved_at: '2026-09-01T00:00:00Z',
  address: 'Example address, Sindh', date_of_birth: '1990-02-03', gender: 'Male',
  education: 'Graduate', blood_group: 'AB+', emergency_contact_name: 'Example Contact',
  emergency_contact_relation: 'Brother', emergency_contact_mobile: '03011234567',
  declaration_accepted: true,
}
const props = { member, photoUrl: null, logoUrl: null, flagUrl: null, qrUrl: 'data:image/png;base64,cXItZXhhbXBsZQ==', verifyUrl: 'https://example.org/verify/JAS-2026-1234' }

describe('membership card rendering', () => {
  it.each(['front', 'back'] as const)('preserves verification and member identity on %s', (side) => {
    const html = renderToStaticMarkup(<MembershipCard {...props} side={side} />)
    expect(html).toContain('Scan to confirm current membership status.')
    expect(html).toContain(props.qrUrl)
    expect(html).toContain('example.org/verify/JAS-2026-1234')
    expect(html).toContain('JAS-2026-1234')
    expect(html).toContain('Approved member')
    expect(html).toContain('PAKISTAN MEO ITTEHAD')
    expect(html).not.toContain('JATT WELFARE ALLIANCE SINDH')
    expect(html).not.toContain('JATT ALLIANCE SINDH')
  })
  it.each(['pending', 'rejected'] as const)('never labels a %s member as approved', (status) => {
    for (const side of ['front', 'back'] as const) {
      const html = renderToStaticMarkup(<MembershipCard {...props} member={{ ...member, status }} side={side} />)
      expect(html).not.toContain('Approved member')
      expect(html).toContain(status === 'pending' ? 'Pending review' : 'Not approved')
    }
  })
  it('retains emergency details and formatted personal identifiers on the back', () => {
    const html = renderToStaticMarkup(<MembershipCard {...props} side="back" />)
    for (const value of ['Example address, Sindh', 'Example Contact', 'Brother', '03011234567', '44404-1234567-8', '+923001234567', '3 Feb 1990', 'AB+', 'Graduate']) {
      expect(html).toContain(value)
    }
    expect(html).toContain('/jas/signature.png')
    expect(html).toContain('alt="Chairman signature"')
    expect(html).toContain('Chairman Signature')
    expect(html).toContain('>CHAIRMAN<')
    expect(html).not.toContain('GENERAL SECRETARY')
  })
  it('puts issue number first in the original JAS back rail and retains member data', () => {
    const back = renderToStaticMarkup(<MembershipCard {...props} side="back" />)
    expect(back.indexOf('Issue number / version')).toBeLessThan(back.indexOf(props.qrUrl))
    const front = renderToStaticMarkup(<MembershipCard {...props} side="front" />)
    expect(front).toContain('data-card-design="jwas-jas-direct-v1.1"')
    expect(front).not.toContain('card-r2-front-art.webp')
    expect(front).toContain(member.full_name)
  })
  it('retains original JAS Tailwind visual elements with Meo Ittehad identity and live status', () => {
    const logoUrl = '/jas/logo.webp'
    for (const side of ['front', 'back'] as const) {
      const html = renderToStaticMarkup(<MembershipCard {...props} logoUrl={logoUrl} side={side} />)
      expect(html).toContain('data-card-design="jwas-jas-direct-v1.1"')
      expect(html).toContain('from-slate-950 via-emerald-950 to-slate-900')
      expect(html).toContain('opacity-[0.04]')
      expect(html).toContain('font-black')
      expect(html).toContain('>Scan to confirm current membership status.<')
      expect(html).toContain('>Approved member<')
      expect(html).not.toContain('card-r2-front-art.webp')
      expect(html).not.toContain('card-r2-back-art.webp')
    }
    const front = renderToStaticMarkup(<MembershipCard {...props} logoUrl={logoUrl} side="front" />)
    expect(front).toContain('from-yellow-400 via-yellow-300 to-amber-500')
    expect(front).toContain('grid-cols-[270px_minmax(0,1fr)_230px]')
    const back = renderToStaticMarkup(<MembershipCard {...props} logoUrl={logoUrl} side="back" />)
    for (const panel of ['Residential Address', 'Emergency Contact', 'Member Information', 'Verification Instructions', 'Terms and Conditions', 'Issuing Authority']) {
      expect(back).toContain(`data-card-panel="${panel}"`)
    }
    expect(back.indexOf('Issue number / version')).toBeLessThan(back.indexOf(props.qrUrl))
  })

  it('keeps the direct-port QR captions separate and the entire membership number on one URL line', () => {
    const number = 'JAS-2026-2147483647'
    const verifyUrl = `https://jwas.app/verify/${number}`
    const front = renderToStaticMarkup(<MembershipCard {...props} side="front" member={{ ...member, member_no: number }} verifyUrl={verifyUrl} />)
    expect(front).toContain('data-card-qr-box="front"')
    expect(front).toContain('data-card-qr-caption')
    expect(front).toContain('data-card-qr-guidance')
    expect(front).toContain(`title="jwas.app/verify/${number}"`)
    expect(front).toMatch(/data-card-url-number[^>]*white-space:nowrap[^>]*>JAS-2026-2147483647<\/span>/)
    expect(front).toContain('data-card-fields="front"')
    expect(front.match(/data-card-field="/g)).toHaveLength(6)
    const back = renderToStaticMarkup(<MembershipCard {...props} side="back" />)
    expect(back).toContain('data-card-qr-box="back"')
    expect(back).toContain('data-card-qr-caption')
    expect(back).toContain('data-card-qr-guidance')
  })

  it('exports both sides with one CR80-proportioned scale', () => {
    expect(membershipPngOptions.width / membershipPngOptions.height).toBeCloseTo(85.60 / 53.98, 3)
    expect(membershipPngOptions.pixelRatio).toBe(3)
  })
  it('shows explicit fallbacks when assets and membership number are unavailable', () => {
    const html = renderToStaticMarkup(<MembershipCard {...props} qrUrl={null} verifyUrl="" side="front" member={{ ...member, member_no: null }} />)
    expect(html).toContain('Photo unavailable')
    expect(html).toContain('QR unavailable')
    expect(html).toContain('Not issued')
    expect(html).toContain('Verification link unavailable')
  })
})
