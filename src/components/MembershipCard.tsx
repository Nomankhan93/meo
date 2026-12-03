import { BRAND } from '../lib/branding'
import type { ReactNode } from 'react'
import {
  getMemberDesignationTitle,
  type MemberCardDesignation,
} from '../lib/member-card-designation'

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

const SIGNATURE_PATH = '/jas/signature.png'
const liveCheck = 'Scan to confirm current membership status.'
function memberStatus(status: MembershipCardMember['status']) {
  return { approved: 'Approved member', pending: 'Pending review', rejected: 'Not approved' }[status]
}

export function MembershipCard({
  side,
  member,
  photoUrl,
  logoUrl,
  flagUrl,
  qrUrl,
  verifyUrl,
}: MembershipCardProps) {
  return (
    <article
      dir="ltr" lang="en" aria-label={`${member.full_name} membership card, ${side}`}
      data-card-design="jwas-jas-direct-v1.1" data-card-side={side}
      className="relative isolate flex shrink-0 flex-col overflow-hidden rounded-[2rem] border border-yellow-500/40 bg-white text-slate-950 shadow-2xl ring-1 ring-emerald-950/10"
      style={{
        width: `${CARD_WIDTH}px`,
        minWidth: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
        textAlign: 'left', colorScheme: 'light',
      }}
    >
      {side === 'front' ? (
        <CardFront
          member={member}
          photoUrl={photoUrl}
          logoUrl={logoUrl}
          flagUrl={flagUrl}
          qrUrl={qrUrl}
          verifyUrl={verifyUrl}
        />
      ) : (
        <CardBack
          member={member}
          logoUrl={logoUrl}
          flagUrl={flagUrl}
          qrUrl={qrUrl}
          verifyUrl={verifyUrl}
        />
      )}
    </article>
  )
}

function CardFront({
  member,
  photoUrl,
  logoUrl,
  flagUrl,
  qrUrl,
  verifyUrl,
}: Omit<MembershipCardProps, 'side'>) {
  const profession = member.profession || 'Not provided'
  const designationTitle = getMemberDesignationTitle(member.activeDesignation)

  return (
    <>
      <CardHeader
        logoUrl={logoUrl}
        label="Digital Member ID"
        title={BRAND.name.toUpperCase()}
        subtitle="Official membership card"
        badge={memberStatus(member.status)}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
        <SoftBackground logoUrl={logoUrl} flagUrl={flagUrl} />

        <div className="relative grid h-full grid-cols-[270px_minmax(0,1fr)_230px] gap-8 p-8">
          <section data-card-panel="identity" className="min-w-0 space-y-4">
            <div className="rounded-[2.2rem] bg-gradient-to-br from-yellow-400 via-yellow-300 to-amber-500 p-[5px] shadow-xl">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={`${member.full_name} profile photo`}
                  className="h-[250px] w-[250px] rounded-[1.9rem] border-4 border-white object-cover object-top"
                  draggable={false}
                />
              ) : (
                <div className="flex h-[250px] w-[250px] items-center justify-center rounded-[1.9rem] border-4 border-white bg-slate-100 text-[16px] font-bold text-slate-500">
                  Photo unavailable
                </div>
              )}
            </div>

            <div className="rounded-[1.5rem] border border-yellow-400 bg-slate-950 px-5 py-4 text-center shadow-lg">
              <p className="text-[13px] font-black uppercase tracking-[0.22em] text-yellow-300">
                Member No
              </p>
              <p className="mt-2 break-all text-[22px] font-black leading-tight text-white">
                {member.member_no || 'Not issued'}
              </p>
            </div>

            {designationTitle ? (
              <div className="rounded-[1.1rem] border border-emerald-200 bg-emerald-50/95 px-4 py-3 text-center shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-700">
                  Designation
                </p>
                <p className="mt-1 break-words text-[18px] font-black leading-tight text-slate-950">
                  {designationTitle}
                </p>
              </div>
            ) : null}
          </section>

          <section data-card-panel="front-record" className="min-w-0 flex flex-col justify-between">
            <div>
              <p className="text-[16px] font-black uppercase tracking-[0.18em] text-slate-500">
                Member Name
              </p>
              <h3 className="mt-2 break-words font-black leading-[1.04] tracking-tight text-slate-950"
                style={{ fontSize: member.full_name.length > 32 ? 36 : 46 }}>
                {member.full_name}
              </h3>

              <div className="mt-5 h-[3px] w-28 rounded-full bg-gradient-to-r from-slate-950 via-yellow-500 to-yellow-300" />
            </div>

            <div data-card-fields="front" className="grid grid-cols-2 gap-x-12"
              style={{ flexShrink: 0, gridTemplateRows: 'repeat(3, minmax(76px, auto))', rowGap: 12 }}>
              <Info label="Father Name" value={member.father_name} />
              <Info label="District" value={member.district} />
              <Info label="Taluka" value={member.taluka || 'Not provided'} />
              <Info label="Profession" value={profession} />
              <Info
                label="Approved Date"
                value={member.status === 'approved' ? formatDate(member.approved_at) : 'Not approved'}
              />
              <Info label="Status" value={memberStatus(member.status)} />
            </div>

            <div className="rounded-[1.4rem] border border-slate-200 bg-white/90 px-5 py-4 shadow-sm">
              <p className="text-[13px] font-black uppercase tracking-[0.18em] text-slate-500">
                Verification Notice
              </p>
              <p className="mt-2 text-[15px] font-semibold leading-6 text-slate-700">
                This card is valid only when the QR verification page confirms
                the current membership status.
              </p>
            </div>
          </section>

          <QrPanel
            qrUrl={qrUrl}
            verifyUrl={verifyUrl}
          />
        </div>
      </div>

      <CardFooter>
        This card is digitally generated by Jatt Welfare Alliance Sindh. QR verification
        confirms the current membership record.
      </CardFooter>
    </>
  )
}

function CardBack({
  member,
  logoUrl,
  flagUrl,
  qrUrl,
  verifyUrl,
}: Omit<MembershipCardProps, 'side' | 'photoUrl'>) {
  return (
    <>
      <CardHeader
        logoUrl={logoUrl}
        label={BRAND.name.toUpperCase()}
        title="CARDHOLDER DETAILS"
        subtitle="Address, emergency contact, verification and issuing authority"
        badge={memberStatus(member.status)}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
        <SoftBackground logoUrl={logoUrl} flagUrl={flagUrl} />

        <div className="relative grid h-full min-h-0 grid-cols-[minmax(0,1fr)_260px] gap-4 p-5">
          <section className="grid h-full min-h-0 grid-cols-2 grid-rows-[1fr_1.1fr_1.25fr] gap-3.5">
            <BackPanel title="Residential Address" tone="gold">
              <p className="break-words text-[14px] font-black leading-snug text-slate-950">
                {member.address || 'Full street address not provided.'}
              </p>
              <p className="mt-1.5 break-words text-[12.5px] font-bold text-slate-800">
                {member.taluka || 'Taluka not provided'}, {member.district}
              </p>
            </BackPanel>

            <BackPanel title="Emergency Contact">
              {member.emergency_contact_name || member.emergency_contact_mobile ? (
                <div className="space-y-1">
                  <p className="break-words text-[14px] font-black text-slate-950">
                    {member.emergency_contact_name || 'Name not provided'}
                  </p>
                  <p className="text-[12px] font-bold text-slate-700">
                    <span className="mr-1 text-[10px] font-black uppercase tracking-wider text-slate-500">Relation:</span>
                    {member.emergency_contact_relation || 'N/A'}
                  </p>
                  <p className="text-[14px] font-black text-slate-950">
                    {formatMobile(member.emergency_contact_mobile)}
                  </p>
                </div>
              ) : (
                <p className="text-[13px] font-bold text-slate-500">Not provided.</p>
              )}
            </BackPanel>

            <BackPanel title="Member Information">
              <div className="grid w-full grid-cols-3 gap-x-3 gap-y-1.5">
                <MiniInfo label="DOB" value={formatDate(member.date_of_birth)} />
                <MiniInfo label="Gender" value={member.gender || 'N/A'} />
                <MiniInfo label="Blood" value={member.blood_group || 'N/A'} />
                <MiniInfo label="Education" value={member.education || 'N/A'} />
                <MiniInfo
                  label="Designation"
                  value={getMemberDesignationTitle(member.activeDesignation) || 'Member'}
                />
                <MiniInfo label="CNIC" value={formatCnic(member.cnic)} />
                <MiniInfo label="Mobile" value={formatMobile(member.mobile)} />
              </div>
            </BackPanel>

            <BackPanel title="Verification Instructions">
              <p className="text-[12px] font-semibold leading-relaxed text-slate-700">
                Scan the QR code or visit the verification URL. Match verified name, member number, district and approval status before accepting this card as valid.
              </p>
            </BackPanel>

            <BackPanel title="Terms and Conditions">
              <ul className="list-disc space-y-1 pl-3.5 text-[11.5px] font-semibold leading-tight text-slate-700">
                <li>This card remains property of Jatt Welfare Alliance Sindh.</li>
                <li>Misuse, alteration or transfer is strictly prohibited.</li>
                <li>Validity depends on live QR verification status.</li>
              </ul>
            </BackPanel>

            <BackPanel
              title="Issuing Authority"
              tone="dark"
              contentClassName="flex flex-1 flex-col justify-between"
            >
              <div className="flex h-[75px] items-center overflow-hidden rounded-xl bg-white/80 px-2 ring-1 ring-slate-200">
                <img
                  src={SIGNATURE_PATH}
                  alt="Chairman signature"
                  className="h-[70px] w-full object-contain object-left brightness-75 contrast-150 saturate-0"
                  draggable={false}
                />
              </div>

              <div>
                <div className="h-[1.5px] w-full bg-slate-400" />
                <p className="mt-1 text-[15px] font-black leading-none text-slate-950">
                  Chairman Signature
                </p>
                <p className="mt-0.5 text-[11px] font-black uppercase tracking-[0.08em] text-slate-600">
                  CHAIRMAN
                </p>
              </div>
            </BackPanel>
          </section>

          <aside data-card-panel="back-verification" className="flex h-full min-h-0 flex-col justify-between gap-2.5 rounded-[1.25rem] border border-slate-200 bg-white/95 p-3.5 shadow-md">
            <div className="rounded-xl border border-yellow-400 bg-slate-950 px-3 py-2.5 text-center shadow-sm">
              <p className="text-[10.5px] font-black uppercase tracking-[0.16em] text-yellow-300">
                Issue number / version
              </p>
              <p className="mt-0.5 break-all text-[15px] font-black text-white">
                {buildMemberCardIssueLabel(member.member_no)}
              </p>
            </div>

            <div data-card-qr-box="back" className="rounded-xl bg-white p-2 text-center shadow-sm ring-1 ring-slate-200"
              style={{ flexShrink: 0, paddingBottom: 14 }}>
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt="Membership verification QR code"
                  className="mx-auto h-[160px] w-[160px] bg-white p-1"
                  draggable={false}
                />
              ) : (
                <div className="mx-auto flex h-[160px] w-[160px] items-center justify-center rounded-lg bg-slate-100 text-[12px] font-bold text-slate-500 ring-1 ring-slate-200">
                  QR unavailable
                </div>
              )}

              <p data-card-qr-caption className="text-center text-[11px] font-black uppercase tracking-[0.16em] text-slate-500"
                style={{ whiteSpace: 'nowrap', lineHeight: '16px', marginTop: 8 }}>
                Scan to verify
              </p>
              <p data-card-qr-guidance className="text-[10px] font-semibold text-slate-600"
                style={{ width: '100%', minHeight: '28px', lineHeight: '14px', marginTop: 6 }}>{liveCheck}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">
                Verification URL
              </p>
              <p className="mt-0.5 text-[10.5px] font-bold leading-tight text-slate-900 break-words [overflow-wrap:anywhere]">
                {displayVerifyUrl(verifyUrl) || 'Verification link unavailable'}
              </p>
            </div>

            <div className="rounded-xl border border-yellow-300 bg-yellow-50/80 p-2.5">
              <p className="text-[10px] font-black uppercase tracking-wide text-yellow-800">
                Organization
              </p>
              <p className="mt-0.5 text-[13px] font-black leading-tight text-slate-950">
                Jatt Welfare Alliance Sindh
              </p>
              <p className="text-[10.5px] font-semibold text-slate-600">
                Sindh, Pakistan
              </p>
            </div>
          </aside>
        </div>
      </div>

      <CardFooter>
        This card is valid only when the QR verification page confirms the membership as approved and active.
      </CardFooter>
    </>
  )
}

function CardHeader({
  logoUrl,
  label,
  title,
  subtitle,
  badge,
}: {
  logoUrl: string | null
  label: string
  title: string
  subtitle: string
  badge: string
}) {
  return (
    <header className="relative h-[160px] shrink-0 overflow-hidden bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 px-8 py-5 text-white">
      <div className="absolute right-0 top-0 h-48 w-48 rounded-bl-full bg-yellow-300/15" />
      <div className="absolute bottom-0 left-0 h-32 w-32 rounded-tr-full bg-white/8" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(250,204,21,0.20),transparent_34%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[4px] bg-gradient-to-r from-yellow-500 via-yellow-300 to-amber-600" />

      <div className="relative flex items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <LogoMark logoUrl={logoUrl} />

          <div className="min-w-0 max-w-[830px]">
            <p className="text-[12px] font-black uppercase tracking-[0.3em] text-yellow-300">
              {label}
            </p>

            <h2 className="mt-1.5 whitespace-nowrap font-black uppercase leading-none tracking-tight text-white"
              style={{ fontSize: title.length > 25 ? 36 : 48 }}>
              {title}
            </h2>

            <p className="mt-2 text-[14px] font-semibold text-emerald-50">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="shrink-0 min-w-[150px] whitespace-nowrap rounded-xl border border-yellow-300/80 bg-yellow-400/90 px-5 py-2.5 text-center text-[13px] font-black uppercase tracking-wider text-slate-950 shadow-md backdrop-blur-sm">
          {badge}
        </div>
      </div>
    </header>
  )
}

function LogoMark({ logoUrl }: { logoUrl: string | null }) {
  return logoUrl ? (
    <img
      src={logoUrl}
      alt="Jatt Welfare Alliance Sindh logo"
      className="h-20 w-20 rounded-full border-2 border-yellow-400 bg-white object-cover object-top shadow-xl"
      draggable={false}
    />
  ) : (
    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-yellow-400 bg-slate-950 text-lg font-black text-yellow-300 shadow-xl">
      JWAS
    </div>
  )
}

function SoftBackground({
  logoUrl,
  flagUrl,
}: {
  logoUrl: string | null
  flagUrl: string | null
}) {
  return (
    <>
      {flagUrl ? (
        <>
          <img
            src={flagUrl}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.09] mix-blend-multiply"
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-0 bg-white/[0.80]" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/[0.94] via-white/[0.84] to-white/[0.74]" />
        </>
      ) : null}

      {logoUrl ? (
        <img
          src={logoUrl}
          alt=""
          className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover opacity-[0.04]"
          draggable={false}
        />
      ) : null}
    </>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div data-card-field={label} className="min-w-0">
      <p data-card-field-label className="text-[13px] font-black uppercase tracking-[0.16em] text-slate-500"
        style={{ lineHeight: '17px' }}>
        {label}
      </p>
      <p data-card-field-value className="break-words text-[21px] font-black text-slate-950"
        style={{ marginTop: 6, lineHeight: '26px' }}>
        {value}
      </p>
    </div>
  )
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[9.5px] font-black uppercase tracking-wider text-emerald-800">
        {label}
      </p>
      <p
        className="mt-0.5 break-words [overflow-wrap:anywhere] text-[12.5px] font-black leading-tight text-slate-950"
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

function BackPanel({
  title,
  children,
  tone = 'light',
  contentClassName = '',
}: {
  title: string
  children: ReactNode
  tone?: 'light' | 'gold' | 'dark'
  contentClassName?: string
}) {
  const toneClass =
    tone === 'gold'
      ? 'border-amber-300/80 bg-amber-50/60'
      : tone === 'dark'
        ? 'border-slate-300 bg-slate-50/80'
        : 'border-slate-200 bg-white/90'

  return (
    <section
      data-card-panel={title}
      className={`flex min-h-0 flex-col overflow-hidden rounded-[1rem] border p-3 shadow-sm ${toneClass}`}
    >
      <h3 className="shrink-0 text-[10.5px] font-black uppercase tracking-[0.16em] text-emerald-800">
        {title}
      </h3>

      <div
        className={`mt-1.5 min-h-0 text-[12.5px] font-semibold leading-normal text-slate-700 ${contentClassName}`}
      >
        {children}
      </div>
    </section>
  )
}

function QrPanel({
  qrUrl,
  verifyUrl,
}: {
  qrUrl: string | null
  verifyUrl: string
}) {
  return (
    <aside data-card-panel="front-verification" className="flex items-center justify-center">
      <div data-card-qr-box="front" className="flex h-[365px] w-[220px] flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white/95 px-4 py-5 shadow-lg"
        style={{ flexShrink: 0 }}>
        {qrUrl ? (
          <img
            src={qrUrl}
            alt="Membership verification QR code"
            className="h-[170px] w-[170px] bg-white p-1.5 ring-1 ring-slate-200" style={{ flexShrink: 0 }}
            draggable={false}
          />
        ) : (
          <div className="flex h-[170px] w-[170px] items-center justify-center rounded-xl bg-slate-100 text-[12px] font-bold text-slate-500 ring-1 ring-slate-200" style={{ flexShrink: 0 }}>
            QR unavailable
          </div>
        )}

        <p data-card-qr-caption className="text-center text-[14px] font-black uppercase tracking-[0.16em] text-slate-500"
          style={{ width: '100%', flexShrink: 0, whiteSpace: 'nowrap', lineHeight: '19px', marginTop: 20 }}>
          Scan to verify
        </p>
        <p data-card-qr-guidance className="text-center text-[10px] font-semibold text-slate-600"
          style={{ width: '100%', flexShrink: 0, minHeight: '28px', lineHeight: '14px', marginTop: 6 }}>{liveCheck}</p>

        <p data-card-qr-url className="text-center text-[11px] font-bold text-slate-500"
          style={{ width: '100%', flexShrink: 0, lineHeight: '16px', marginTop: 12 }}>
          <FrontVerificationUrl value={verifyUrl} />
        </p>
      </div>
    </aside>
  )
}

// Break a long verification URL at the path separator, never inside an issued member number.
function FrontVerificationUrl({ value }: { value: string }) {
  const text = displayVerifyUrl(value)
  const match = /^(.*\/)(JAS-\d{4}-\d{4,10})([?#].*)?$/.exec(text)
  if (!match) return <span style={{ overflowWrap: 'anywhere' }}>{text}</span>
  return <span title={text}>
    <span style={{ display: 'block', overflowWrap: 'anywhere' }}>{match[1]}</span>
    <span data-card-url-number style={{ display: 'block', whiteSpace: 'nowrap' }}>{match[2]}</span>
    {match[3] ? <span style={{ display: 'block', overflowWrap: 'anywhere' }}>{match[3]}</span> : null}
  </span>
}

function CardFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="shrink-0 border-t border-slate-200 bg-slate-100 px-8 py-2">
      <p className="text-[12px] font-bold leading-5 text-slate-700">
        {children}
      </p>
    </footer>
  )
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
