import { BRAND } from '../lib/branding'
import type { CSSProperties, ReactNode } from 'react'
import { getMemberDesignationTitle, type MemberCardDesignation } from '../lib/member-card-designation'
import { buildMemberCardIssueLabel } from '../lib/member-card-config'

export const CARD_WIDTH = 1280
export const CARD_HEIGHT = 807
export const membershipPngOptions = { width: CARD_WIDTH, height: CARD_HEIGHT, pixelRatio: 3 } as const
export type CardSide = 'front' | 'back'

export type MembershipCardMember = {
  id: string
  member_no: string | null
  full_name: string
  father_name: string
  cnic: string
  mobile: string
  district: string
  taluka: string | null
  profession: string | null
  caste_branch: string | null
  photo_url: string | null
  status: 'pending' | 'approved' | 'rejected'
  approved_at: string | null

  address: string | null
  date_of_birth: string | null
  gender: string | null
  education: string | null
  blood_group: string | null
  emergency_contact_name: string | null
  emergency_contact_relation: string | null
  emergency_contact_mobile: string | null
  declaration_accepted: boolean
  activeDesignation?: MemberCardDesignation | null
}

type MembershipCardProps = {
  side: CardSide
  member: MembershipCardMember
  photoUrl: string | null
  logoUrl: string | null
  flagUrl: string | null
  qrUrl: string | null
  verifyUrl: string
}

const FOREST = '#07381c'
const TEAL = '#267248'
const MUTED = '#435849'
const LINE = '#c5dacb'
const SIGNATURE_PATH = '/jas/signature.png'
const liveCheck = 'Scan to confirm current membership status.'
const labelStyle: CSSProperties = { margin: 0, color: MUTED, fontSize: 22, fontWeight: 700, letterSpacing: .4, lineHeight: 1.12, textTransform: 'uppercase' }

export function MembershipCard({ side, member, photoUrl, logoUrl, qrUrl, verifyUrl }: MembershipCardProps) {
  return (
    <article
      dir="ltr"
      lang="en"
      aria-label={`${member.full_name} membership card, ${side}`}
      data-card-design="green-crescent-v1-r1"
      style={{ width: CARD_WIDTH, minWidth: CARD_WIDTH, height: CARD_HEIGHT, flexShrink: 0, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 24, border: `1px solid ${LINE}`, background: '#ffffff', color: FOREST, fontFamily: 'Arial, "Segoe UI", sans-serif', lineHeight: 1.4, textAlign: 'left', colorScheme: 'light' }}
    >
      {side === 'front' ? (
        <CardFront member={member} logoUrl={logoUrl} photoUrl={photoUrl} qrUrl={qrUrl} verifyUrl={verifyUrl} />
      ) : (
        <>
          <header style={{ padding: 10, textAlign: 'center', background: FOREST, color: 'white', fontSize: 32, fontWeight: 800 }}>CARDHOLDER INFORMATION</header>
          <CardBack member={member} qrUrl={qrUrl} verifyUrl={verifyUrl} />
          <footer style={{ background: FOREST, color: 'white', display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: 54, flexShrink: 0, fontSize: 24, fontWeight: 700 }}>
            <span>{BRAND.name.toUpperCase()}</span><i style={{ color: '#eee09d' }}>{BRAND.tagline}</i>
          </footer>
        </>
      )}
    </article>
  )
}

function memberStatus(status: MembershipCardMember['status']) {
  return { approved: 'Approved member', pending: 'Pending review', rejected: 'Not approved' }[status]
}

function CardFront({ member, logoUrl, photoUrl, qrUrl, verifyUrl }: Omit<MembershipCardProps, 'side' | 'flagUrl'>) {
  return (
    <>
      <header style={{ display: 'grid', gridTemplateColumns: '292px 1fr 300px', height: 180, flexShrink: 0, position: 'relative' }}>
        <div style={{ display: 'grid', placeItems: 'center', color: 'white', background: FOREST, borderBottomRightRadius: 76 }}>
          {logoUrl ? <img src={logoUrl} alt="Jatt Welfare Alliance Sindh logo" style={{ width: 152, height: 152, objectFit: 'contain', borderRadius: '50%' }} /> : BRAND.shortName}
        </div>
        <div style={{ alignSelf: 'center', paddingLeft: 30 }}>
          <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.02 }}>{BRAND.name.toUpperCase()}</h2>
          <p style={{ ...labelStyle, margin: '5px 0' }}>Membership card</p>
          <i style={{ fontSize: 23 }}>{BRAND.tagline}</i>
        </div>
        <img src="/jas/card-mausoleum.webp" alt="" style={{ position: 'absolute', top: 0, right: 0, width: 300, height: 294, objectFit: 'cover', objectPosition: 'center' }} />
      </header>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '242px minmax(0,1fr) 300px', gap: 30, padding: '20px 28px', minHeight: 0 }}>
        <section>
          <div style={{ height: 268, background: '#eff4ef', borderRadius: 20, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
            {photoUrl ? <img src={photoUrl} alt={member.full_name + ' profile photo'} style={{ width: '100%', height: 268, objectFit: 'cover', objectPosition: 'center top' }} /> : 'Photo unavailable'}
          </div>
          <p style={{ background: { approved: FOREST, pending: '#734b08', rejected: '#802739' }[member.status], color: 'white', padding: 8, borderRadius: 8, textAlign: 'center', fontWeight: 700, fontSize: 21 }}>{memberStatus(member.status)}</p>
          <Field label="Designation" value={getMemberDesignationTitle(member.activeDesignation) || 'Member'} />
        </section>
        <section>
          <p style={labelStyle}>Member name</p>
          <h3 style={{ fontWeight: 800, margin: '4px 0 20px', overflowWrap: 'anywhere', fontSize: fitSize(member.full_name, 56, 27, 20), lineHeight: 1.1 }}>{member.full_name}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 28, borderTop: '2px solid #95b798', paddingTop: 25 }}>
            <Field label="Father name" value={member.father_name} /><Field label="District" value={member.district} />
            <Field label="Taluka" value={member.taluka} /><Field label="Profession" value={member.profession} />
          </div>
        </section>
        <aside style={{ alignSelf: 'end', textAlign: 'center', overflowWrap: 'anywhere', fontSize: 18, lineHeight: 1.18 }}>
          <QrBlock qrUrl={qrUrl} size={272} /><strong>{liveCheck}</strong><br />{displayVerifyUrl(verifyUrl)}
        </aside>
      </div>
      <footer style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr .8fr', padding: '21px 34px', background: FOREST, color: 'white', gap: 30 }}>
        {[['Membership number', member.member_no || 'Not issued'], ['Approved on', member.status === 'approved' ? formatDate(member.approved_at) : 'Not approved'], ['Blood group', member.blood_group || 'Not provided']].map(([label, value]) => (
          <div key={label}><div style={{ fontSize: 22, textTransform: 'uppercase' }}>{label}</div><strong style={{ fontSize: 36 }}>{value}</strong></div>
        ))}
      </footer>
    </>
  )
}

function CardBack({ member, qrUrl, verifyUrl }: Pick<MembershipCardProps, 'member' | 'qrUrl' | 'verifyUrl'>) {
  const designation = getMemberDesignationTitle(member.activeDesignation) || 'Member'
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '330px minmax(0,1fr)', gap: 24, padding: '12px 22px' }}>
      <div style={{ gridColumn: 2, gridRow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 6, minWidth: 0 }}>
        <Panel title="Residential address">
          <p style={{ margin: '4px 0', fontSize: fitSize(member.address || '', 30, 22, 78), fontWeight: 700, lineHeight: 1.12, overflowWrap: 'anywhere' }}>{member.address || 'Not provided'}</p>
          <p style={{ margin: 0, fontSize: 22 }}>{[member.taluka, member.district].filter(Boolean).join(', ')}</p>
        </Panel>
        <Panel title="Emergency contact">
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 12, alignItems: 'start', fontSize: 26, lineHeight: 1.15, overflowWrap: 'anywhere' }}>
            <strong>{member.emergency_contact_name || 'Not provided'}</strong>
            <span>{member.emergency_contact_relation || 'Not provided'}</span>
            <strong>{formatMobile(member.emergency_contact_mobile)}</strong>
          </div>
        </Panel>
        <Panel title="Personal record">
          <div style={{ display: 'grid', gridTemplateColumns: '1.42fr 1.2fr 1fr .7fr', gap: '9px 12px', marginTop: 12 }}>
            <Field small label="CNIC" value={formatCnic(member.cnic)} />
            <Field small label="Mobile" value={formatMobile(member.mobile)} />
            <Field small label="Date of birth" value={formatDate(member.date_of_birth)} />
            <Field small label="Gender" value={member.gender} />
            <Field small label="Education" value={member.education} />
            <Field small label="Blood group" value={member.blood_group} />
            <div style={{ gridColumn: 'span 2', minWidth: 0 }}><Field small label="Designation" value={designation} /></div>
          </div>
        </Panel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 0, minHeight: 0 }}>
          <Panel title="Cardholder guidance">
            <ul style={{ margin: '3px 0 0', paddingLeft: 23, fontSize: 21, color: MUTED, lineHeight: 1.16, listStyle: 'disc' }}>
              <li>This card remains the property of Jatt Welfare Alliance Sindh.</li>
              <li>Misuse, alteration or transfer is prohibited.</li>
              <li>Match the name, member number and approval status with the live verification record.</li>
            </ul>
          </Panel>

        </div>
      </div>
      <aside style={{ borderRadius: 12, padding: '6px 12px', boxSizing: 'border-box', gridColumn: 1, gridRow: 1, background: '#f1f7f1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
        <div>
          <p style={{ ...labelStyle, color: TEAL, fontSize: 20 }}>Issue number / version</p>
          <p style={{ margin: '7px 0 0', fontSize: 25, fontWeight: 800, overflowWrap: 'anywhere' }}>{buildMemberCardIssueLabel(member.member_no)}</p>
        </div>
        <div>
          <QrBlock qrUrl={qrUrl} size={282} />
          <p style={{ margin: '9px 0 0', textAlign: 'center', fontSize: 20, fontWeight: 700 }}>{liveCheck}</p>
        </div>
        <div>
          <p style={{ ...labelStyle, fontSize: 20 }}>Verification URL</p>
          <p style={{ margin: '6px 0 0', fontSize: 18, lineHeight: 1.15, overflowWrap: 'anywhere' }}>{displayVerifyUrl(verifyUrl)}</p>
        </div>
          <section style={{ display: 'flex', flexDirection: 'column', minHeight: 0, paddingTop: 3 }}>
            <p style={{ ...labelStyle, color: TEAL }}>Issuing authority</p>
            <img src={SIGNATURE_PATH} alt="Chairman signature" draggable={false} style={{ width: 180, height: 60, maxWidth: '100%', objectFit: 'contain', objectPosition: 'left center', margin: '6px 0', flexShrink: 0 }} />
            <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: 7 }}>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Chairman Signature</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: MUTED, fontWeight: 700, letterSpacing: 1 }}>CHAIRMAN</p>
            </div>
          </section>
        <p style={labelStyle}>{memberStatus(member.status)}</p>
      </aside>
    </div>
  )
}

function QrBlock({ qrUrl, size }: { qrUrl: string | null; size: number }) {
  return (
    <div style={{ width: size, height: size, padding: 0, boxSizing: 'border-box', background: '#ffffff', marginInline: 'auto', flexShrink: 0 }}>
      {qrUrl
        ? <img src={qrUrl} alt="Membership verification QR code" draggable={false} style={{ width: size, height: size, maxWidth: 'none', objectFit: 'contain', display: 'block' }} />
        : <div style={{ width: size, height: size, display: 'grid', placeItems: 'center', color: MUTED, fontSize: 13, textAlign: 'center', background: '#f4f7fb' }}>QR unavailable</div>}
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section style={{ minWidth: 0, borderTop: `2px solid ${LINE}`, paddingTop: 5 }}><h3 style={{ ...labelStyle, color: TEAL }}>{title}</h3>{children}</section>
}

function Field({ label, value, small = false }: { label: string; value: string | null | undefined; small?: boolean }) {
  const text = value?.trim() || 'Not provided'
  return <div style={{ minWidth: 0 }}><p style={{ ...labelStyle, fontSize: small ? 21 : 23 }}>{label}</p><p style={{ margin: '4px 0 0', fontSize: fitSize(text, small ? 28 : 33, small ? 22 : 24, 21), fontWeight: 700, lineHeight: 1.12, overflowWrap: 'anywhere' }}>{text}</p></div>
}

function fitSize(value: string, preferred: number, minimum: number, threshold: number) {
  return Math.max(minimum, preferred - Math.max(0, value.length - threshold) * .4)
}

function displayVerifyUrl(value: string) {
  if (!value) return 'Verification link unavailable'
  try { const url = new URL(value); return `${url.host}${url.pathname}${url.search}` }
  catch { return value.replace(/^https?:\/\//, '') }
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Not provided'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not provided'
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

function formatCnic(value: string | null | undefined) {
  if (!value) return 'Not provided'
  const digits = value.replace(/\D/g, '')
  return digits.length === 13 ? `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}` : value
}

function formatMobile(value: string | null | undefined) {
  if (!value) return 'Not provided'
  const digits = value.replace(/\D/g, '')
  return digits.startsWith('92') && digits.length === 12 ? `+${digits}` : value
}
