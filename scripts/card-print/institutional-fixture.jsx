import '../../src/styles.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import jsQR from 'jsqr'
import { MembershipCard, membershipPngOptions } from '../../src/components/MembershipCard'
import { membershipQrDataUrl } from '../../src/lib/shared/qrcode'
import { exportElementAsPng } from '../../src/lib/shared/card-export'
import { buildMemberVerificationUrl } from '../../src/lib/member-card-config'

// Synthetic records only, no network or authenticated database operations.
const long = {
  id: 'fixture-long', member_no: 'JAS-2026-10001', full_name: 'Muhammad Abdul Rehman Sikander Ali Khan',
  father_name: 'Muhammad Abdul Ghafoor', district: 'Karachi East', taluka: 'Gulshan-e-Iqbal', profession: 'Secondary School Teacher',
  status: 'approved', approved_at: '2026-12-03', address: 'House 317, Block Seven, Karachi Administration Cooperative Housing Society, Karachi East, Sindh',
  education: 'Graduate', gender: 'Male', mobile: '03001234567', cnic: '1234567890123', date_of_birth: '1990-01-01', blood_group: 'AB+',
  emergency_contact_name: 'Muhammad Abdul Ghafoor', emergency_contact_relation: 'Father', emergency_contact_mobile: '03011234567',
  caste_branch: null, photo_url: null, declaration_accepted: true,
  activeDesignation: { title: 'District Coordination Committee Member' },
}
const short = { ...long, id: 'fixture-short', member_no: 'JAS-2026-0002', full_name: 'Sample Member', father_name: 'Sample Father', address: 'Sample Road, Karachi East', activeDesignation: null }
const root = createRoot(document.querySelector('#root'))
window.renderInstitutional = async (side, variant, status = 'approved') => {
  const member = { ...(variant === 'long' ? long : short), status }
  const url = buildMemberVerificationUrl(member.member_no, 'https://jwas.app')
  const qrUrl = await membershipQrDataUrl(url)
  flushSync(() => root.render(<MembershipCard side={side} member={member} photoUrl={null} logoUrl="/jas/logo.webp" flagUrl={null} qrUrl={qrUrl} verifyUrl={url} />))
  await document.fonts.ready
  await Promise.all([...document.querySelectorAll('article img')].map(img => img.decode()))
  return url
}
window.exportInstitutional = async name => exportElementAsPng(document.querySelector('article'), name + '.png', membershipPngOptions)
window.inspectInstitutional = async dataUrl => {
  const image = new Image(); image.src = dataUrl; await image.decode()
  const results = []
  for (const width of [1280, 1011]) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = Math.round(width * image.height / image.width)
    const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    results.push(jsQR(pixels.data, pixels.width, pixels.height)?.data)
  }
  return { width: image.width, height: image.height, results }
}
