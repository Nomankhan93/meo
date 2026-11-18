// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ComponentType, ReactNode } from 'react'
import { I18nProvider } from '../lib/i18n'

const state = vi.hoisted(() => ({
  role: 'super_admin',
  auditFetch: vi.fn(),
  rpc: vi.fn(),
}))

vi.mock('../lib/use-finance-access', () => ({
  useFinanceAccess: () => ({ checking: false, allowed: true, userId: 'admin-test', revision: 0 }),
}))
vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
  useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
    select({ location: { pathname: '/admin' } }),
  useNavigate: () => vi.fn(),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  Outlet: () => null,
}))
vi.mock('../components/admin/AdminShell', () => ({
  AdminShell: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}))
vi.mock('../lib/audit-logs', () => ({
  fetchAuditLogs: (...args: unknown[]) => state.auditFetch(...args),
  formatAuditDate: (value: string) => value.slice(0, 10),
  getAuditActionClass: () => '',
  getAuditModuleLabel: (value: string) => value,
}))
vi.mock('../lib/area-permissions', () => ({
  loadCurrentAdminAreaAccess: async () => ({ ok: true, isGlobalAdmin: true, isRestricted: false }),
  filterRowsByAreaAccess: (rows: unknown[]) => rows,
  getAreaAccessSummaryText: () => '',
}))
vi.mock('../lib/supabase/client', () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: 'admin-test' } }, error: null }) },
    from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        in: () => Promise.resolve({ data: [{ role: state.role }], error: null }),
      }
      return query
    },
    rpc: (...args: unknown[]) => state.rpc(...args),
  },
}))

import { Route } from './admin'

const auditRows = Array.from({ length: 5 }, (_, i) => ({
  id: `audit-${i + 1}`,
  action: 'insert',
  action_label: `Audit action ${i + 1}`,
  module_key: 'membership',
  record_label: `Audit record ${i + 1}`,
  actor_email: `private-${i + 1}@example.org`,
  created_at: '2026-11-18T08:00:00Z',
}))

beforeEach(() => {
  localStorage.clear()
  state.role = 'super_admin'
  state.auditFetch.mockReset().mockResolvedValue([])
  state.rpc.mockReset().mockImplementation(async (name: string) => {
    if (name === 'membership_admin_directory_summary') return {
      data: {
        stats: { total: 1, pending: 1, approved: 0, rejected: 0, cards: 0 },
        locations: [{ district: 'Umerkot', taluka: 'Kunri' }],
      },
      error: null,
    }
    if (name === 'membership_admin_directory_page') return {
      data: { total: 1, rows: [{
        id: 'member-test', full_name: 'Example Member',
        cnic: '12345-1234567-1', mobile: '03001234567',
        district: 'Umerkot', taluka: 'Kunri', status: 'pending',
        photo_url: null, member_no: null, created_at: '2026-11-18T08:00:00Z',
      }] },
      error: null,
    }
    throw new Error(`Unexpected RPC ${name}`)
  })
})
afterEach(cleanup)

async function mount() {
  const Page = (Route as unknown as { component: ComponentType }).component
  render(<I18nProvider><Page /></I18nProvider>)
  await screen.findByRole('heading', { name: 'Member Applications' })
}

it('shows a three-entry, super-admin-only audit preview beside the work queue; members follow immediately', async () => {
  state.auditFetch.mockResolvedValue(auditRows)
  await mount()

  expect(state.auditFetch).toHaveBeenCalledWith({ limit: 3 })
  const preview = screen.getByRole('region', { name: 'Recent admin activity' })
  expect(preview.querySelectorAll('li')).toHaveLength(3)
  expect(preview.textContent).toContain('Audit action 1')
  expect(preview.textContent).toContain('Audit record 3')
  expect(preview.textContent).not.toContain('Audit record 4')
  expect(preview.textContent).not.toContain('private-1@example.org')
  expect(screen.queryByText('Current member records')).toBeNull()

  const shortcuts = document.querySelector('.admin-overview-section')
  const members = document.querySelector('.admin-members-section')
  expect(shortcuts?.contains(preview)).toBe(true)
  expect(Boolean(shortcuts && members && (shortcuts.compareDocumentPosition(members) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  expect(screen.getByRole('link', { name: 'View all audit logs' }).getAttribute('href')).toBe('/admin/audit-logs')
})

it('shows an empty activity state with an audit link for super admins, without duplicating KPI totals', async () => {
  await mount()
  expect(screen.getByText('No recent activity to display.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'View all audit logs' })).toBeTruthy()
  expect(screen.queryByText('Current member records')).toBeNull()
})

it('hides activity preview rather than showing a false empty history when the audit request fails', async () => {
  state.auditFetch.mockRejectedValue(new Error('Audit service unavailable'))
  await mount()
  expect(state.auditFetch).toHaveBeenCalledWith({ limit: 3 })
  expect(screen.queryByRole('region', { name: 'Recent admin activity' })).toBeNull()
  expect(screen.queryByText('No recent activity to display.')).toBeNull()
})

it('does not fetch or render audit activity for non-super-admin roles', async () => {
  state.role = 'admin'
  await mount()
  expect(state.auditFetch).not.toHaveBeenCalled()
  expect(screen.queryByRole('region', { name: 'Recent admin activity' })).toBeNull()
  expect(screen.queryByRole('link', { name: 'View all audit logs' })).toBeNull()
})

for (const [language, heading, link] of [
  ['ur', 'حالیہ ایڈمن سرگرمی', 'تمام آڈٹ لاگز'],
  ['sd', 'تازي ايڊمن سرگرمي', 'سڀ آڊٽ لاگز'],
] as const) {
  it(`supports ${language} recent-audit labels without changing data access`, async () => {
    localStorage.setItem('jas_language', language)
    state.auditFetch.mockResolvedValue(auditRows.slice(0, 1))
    const Page = (Route as unknown as { component: ComponentType }).component
    render(<I18nProvider><Page /></I18nProvider>)
    await screen.findByRole('region', { name: heading })
    expect(screen.getByRole('link', { name: link }).getAttribute('href')).toBe('/admin/audit-logs')
  })
}
