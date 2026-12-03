import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import jsQR from 'jsqr'
import { MembershipCard, membershipPngOptions } from '../../src/components/MembershipCard'
import { membershipQrDataUrl } from '../../src/lib/shared/qrcode'
import { exportElementAsPng } from '../../src/lib/shared/card-export'
import { buildMemberVerificationUrl } from '../../src/lib/member-card-config'

const member = {
  full_name: 'Muhammad Abdul Rehman Sikander Ali Khan',
  member_no: 'JAS-2026-10001', father_name: 'Muhammad Abdul Ghafoor',
  district: 'Karachi East', taluka: 'Gulshan-e-Iqbal', profession: 'Secondary School Teacher',
  status: 'approved', approved_at: '2026-12-03', address: 'House 317, Block Seven, Karachi Administration Cooperative Housing Society, Karachi East, Sindh',
  education: 'Graduate', gender: 'Male', mobile: '03001234567', cnic: '1234567890123',
  date_of_birth: '1990-01-01', blood_group: 'AB+', emergency_contact_name: 'Muhammad Abdul Ghafoor',
  emergency_contact_relation: 'Father', emergency_contact_mobile: '03011234567',
}
const shortRecord = {
  ...member, member_no: 'JAS-2026-0002', full_name: 'Test 2', father_name: 'Test 1',
  profession: 'Landlord', education: 'BA', blood_group: 'A-', emergency_contact_name: 'Test 1',
  address: 'Plot No A-317, Karachi Administration Society Block 7, Karachi.',
}
const root = createRoot(document.querySelector('#root'))
window.exportSide = async (side, sample) => {
  const record = sample === '0002' ? shortRecord : member
  const url = buildMemberVerificationUrl(record.member_no, 'https://jwas.app')
  const qrUrl = await membershipQrDataUrl(url)
  flushSync(() => root.render(<MembershipCard side={side} member={record} photoUrl={null} logoUrl="/jas/logo.webp" qrUrl={qrUrl} verifyUrl={url} />))
  const card = document.querySelector('article')
  await exportElementAsPng(card, side + '.png', membershipPngOptions)
}
window.inspectPng = async dataUrl => {
  const image = new Image()
  image.src = dataUrl
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 807
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return { width: image.width, height: image.height, url: jsQR(pixels.data, pixels.width, pixels.height)?.data }
}
