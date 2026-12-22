# Pakistan Meo Ittehad rebrand — Phase 1

Branch: `rebrand/pakistan-meo-ittehad` (local only; not pushed or deployed)

## Brand decisions
- Name: **Pakistan Meo Ittehad**
- Urdu: **پاکستان میؤ اتحاد** · Sindhi: **پاڪستان ميئو اتحاد**
- Short / app name: **Meo Ittehad**
- Tagline: **Ittehad · Khidmat · Waqar** (اتحاد، خدمت، وقار)
- Logo: Concept A National Emblem — deep green circle, gold ring, bold white M, gold star, gold unity arc (`public/meo/logo.svg`)
- Colors: Meo Green `#0B3D2E`, Waqar Gold `#C9A227`, Parchment `#F7F3E8`, Ajrak Accent `#7A1E2B` (chapter accent only)
- Former identity: Jatt Welfare Alliance Sindh (JWAS), formerly Jatt Alliance Sindh (JAS)

## What changed in Phase 1
- Central identity in `src/lib/branding.ts`: name, short name, tagline, localized names, SEO/social metadata. `organizationDisplayText()` maps stored JWAS/JAS-era organization prose (English, Urdu, Sindhi) to the new brand at display time.
- User-facing text across `src/` (landing, header/footer, auth, registration consent, dashboard, admin, programs, cards, reports, CSV headings, i18n en/ur/sd), `public/manifest.json`, `public/offline.html`, `public/sw.js` push fallbacks, all 12 `supabase/templates/` auth emails, notification-email and web-push fallbacks in `supabase/functions/`, auth email subjects in `supabase/config.toml`, sender name in `.env.example`, and README title/intro/identity section.
- Design tokens in `src/styles/base.css` aligned to green/gold/parchment (`--meo-green`, `--waqar-gold`, `--ajrak-accent` added; legacy token names kept). Hardcoded navy/teal brand hexes in styles aligned to the same palette. Theme color is `#0B3D2E` in root metadata, manifest, and offline page.
- PWA manifest name/short_name/descriptions/shortcuts use the new brand; background color is parchment.
- Logo references in header, landing, membership card and designation card now use `/meo/logo.svg`; service worker treats `/meo/` assets like legacy `/jas/` assets.
- Card download filenames use a `-Meo-Ittehad-card-` suffix (member-number prefix unchanged).
- Tests updated: branding, header, admin sidebar, finance receipt, notification email subject, member-card config, membership fee fixture, e2e branding/public specs, and the email-template checker now forbids JWAS-era names in templates.

## Intentional legacy retentions (do not rename casually)
- Issued identifiers: `JAS-YYYY-…` member numbers, `JAS-OB-…` office-bearer IDs, their validators, QR verification URLs and sample placeholders.
- Database schema, migrations, RPC/API identifiers, roles, storage buckets/keys (e.g. `jas-app-auth`, `jas_admin_sidebar_collapsed_v1`), CSS class/DOM names, package name `jas-app`, and internal `JAS_*` exports/headers (e.g. `X-JAS-Notification-ID`, service-worker cache message types).
- Domains and email addresses: `jwas.app`, `jasofficial.org`, `support@jasofficial.org` fallbacks are unchanged — no invented replacements.
- Historical documentation and migrations under `docs/` and `supabase/migrations/` retain the names that were current when they were written; stored CMS/notification/audit records are normalized at display time only where `organizationDisplayText()` is applied.
- Legacy artwork files under `public/jas/` (flag, signature, chairman photo, ajrak pattern, Sindh map, payment QR) and the PWA icon family (`public/icon-*.png`, favicon, apple touch icon) are unchanged in Phase 1.

## Follow-ups (separately approved steps)
1. **Flag artwork**: `public/jas/flag.jpeg` still shows the former emblem/name; replace with an approved Pakistan Meo Ittehad flag composition and update card flag references.
2. **Icon regeneration**: regenerate favicon, `icon-16…1024.png`, maskable icons and apple-touch-icon from `public/meo/logo.svg` (or an approved master) and verify legibility/print quality.
3. **Hosted email settings**: sync auth email subjects/templates and `BREVO_SENDER_NAME` in hosted Supabase/Brevo; local config/templates are already updated.
4. **Domain/email**: choose and verify the official domain and support/sender addresses, update env (`PUBLIC_SITE_URL`, `VITE_PUBLIC_SITE_URL`, VAPID subject, donation host allowlist), and redirect `jwas.app` / `jasofficial.org` so issued QR links keep verifying.
5. **New member IDs**: issue `PMI-YYYY-…` numbers for new members only, with validators/verification accepting both `PMI-…` and legacy `JAS-…`.
6. **CMS content**: update stored About/Vision/Mission/Manifesto/Constitution/committee records in the admin CMS (display normalization covers organization names, not Sindh/Jatt-specific prose in stored records).
7. **Chapter motifs**: keep ajrak/Sindh-map artwork as Sindh/Karachi chapter identity rather than national branding; add province/division levels above existing district/taluka scoping if the national structure requires it.
8. **Release**: visual QA (landing, auth, dashboard, admin, card print/export, PWA install, Urdu/Sindhi RTL), then merge/deploy only with explicit approval.
