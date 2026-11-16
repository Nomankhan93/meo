# JWAS DEPLOY.1 — Isolated staging foundation

Status: **setup blocked / no staging resources created yet**.
This document is a non-deploying runbook, not an authorization to release or create billable infrastructure.

## Fixed identities and production exclusions

- Source: private `engradilsikander-sudo/jwas-app`; intended reviewed `main` SHA must be captured before staging deployment.
- Existing production Vercel team: `JAS`, slug `jas-2db8`, project `adil-jat`, project ID `prj_hdwVEbiCDFcH7SWOO2myaSK5Y1dd`.
- Production domains: `jwas.app` and `www.jwas.app`. **Never assign or move these in staging.**
- Production Vercel Git source: `engradilsikander-sudo/adil-jat`. **Do not disconnect or reconnect it in DEPLOY.1.**
- Existing production Supabase ref: `grnwtiqwivtwxkaqryve`, region `eu-north-1`. **Never target it with staging scripts or mutations.**
- No real members, membership payment receipts, auth users, Storage objects, or private keys copied into staging.
- No production email/SMS/push sends, real payment requests, or production webhook targets.
- No enforced GitHub rulesets; existing read-only GitHub Actions CI stays in place.

## Provisioning prerequisites — blocked

1. **Supabase staging project**: operator must select/confirm Supabase organization and accept any quoted nonzero creation cost through the Supabase connector confirmation flow. Proposed name: `jwas-staging`, preferred region: `eu-north-1`. Record its project ref; prove it differs from `grnwtiqwivtwxkaqryve`.
2. **Vercel staging project**: the connected Vercel API returned HTTP 403 on creation in team `jas-2db8`. An operator with required permissions must create the *unlinked/undeployed* `jwas-staging` project from the Vercel dashboard or authenticated CLI, or repair the permission. Record the staging project ID. **Do not use the existing `adil-jat` project.**
3. Capture staging-only access keys securely in Vercel's own environment settings. Never paste secret values into chats, PRs, issues, CI logs or repositories.
4. Production GitHub/Vercel connection and public domains must remain unchanged.

## Safe order of operations (after provisioning)

1. Audit the staged project IDs, region, billing, access controls and deployment protection. Validate no custom production domains or old production Git link.
2. Initialize **only the new empty staging Supabase project** using the reviewed migrations in `supabase/migrations`; confirm the 58 migration versions, post-migration RLS, grants, functions and Storage policies on the *new* project. No SQL writes to production.
3. Use entirely synthetic non-personal test fixtures, separate test accounts, separate Storage objects, and restricted outbound notification integrations (sandbox/disabled).
4. Configure Vercel staging to use only the new staging Supabase URL/key (client-safe) and staging server secret; restrict access to previews. Do not reuse secrets from `grnwtiqwivtwxkaqryve`. Disable/replace real Easypaisa payee and QR (unverified display must fail closed); use safe staging site origin.
5. Keep framework SSR semantics compatible with TanStack Start/Nitro, verify build/output config and Node version. Existing Vercel project reports Node `26.x`; GitHub CI validates `24.22.0`. Validate and pin staging runtime independently (do not change production).
6. After staging configuration and project ID checks, connect only the new private repository to the *staging* Vercel project and deploy reviewed commit to the staging URL. Note that Git-linked projects can deploy on connection/push.
7. Run public SSR / static / redirect smoke tests, browser auth/authorization, member card QR verification, notification controls, PWA, and payment hide/show tests with synthetic data. Record failed tests and exact commit/deployment IDs.
8. Require zero production Supabase writes and zero modifications to `jwas.app` DNS, Git link and domains. Compare production deployment alias/ID against preserved pre-setup snapshot.

## Release and rollback guardrails

- **DEPLOY.1 completion criteria**: separate Supabase and Vercel staging IDs; isolated credentials; migration and policy checks on staging; protected staging URL; application smoke tests; no production mutation; deployment evidence.
- **Not part of DEPLOY.1**: production cutover, changing Vercel project `adil-jat` Git source, migrating personal data, changing fee policy, exposing staging to public indexing, or enabling live payment integrations.
- For DEPLOY.3 later, preserve the known-good production deployment `dpl_2x83rH7zmd5N7yTA5iaPPswdng4E` until a separate approved production release.

## Audit evidence as of 2026-11-16

- Vercel connected team: `JAS` / `jas-2db8` (Hobby), existing project `adil-jat`; no `jwas-staging` project in scoped search at time of audit.
- Supabase accessible organization: `engradilsikander-sudo's Org` (ID `ytpfyuheqeqifgfwvhae`); project creation not attempted without organization selection/possible cost confirmation.
- API creation of the Vercel staging shell failed with HTTP 403 `forbidden`; no Vercel project created.
- New repo has working CI; staging not yet deployed.
