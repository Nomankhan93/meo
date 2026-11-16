# R6.2 P2 synthetic acceptance

Prerequisites: installed locked dependencies, Node.js 22+, and Playwright Chromium
with its OS dependencies. No dotenv file, Supabase instance, or credentials are
needed. Port 3000 must be free.

Run `npm run test:e2e:r62p2`. To focus on payment only, run
`npm run test:e2e:r62p2 -- --grep P2-A5`. The normal `npm run test:e2e` runs the default Playwright suites only.
Use `npm run test:e2e:all` to execute the default suites followed by
the dedicated P2 acceptance matrix.

The runner builds and tests sequentially with verification missing, then with an
explicitly synthetic verified destination. Both use the unchanged application
resolver and components. The unverified build includes populated synthetic
fields and a true QR flag to prove those cannot bypass account verification.
IBAN is optional and omitted; checksum/invalid-IBAN coverage remains in the
payment unit tests and production-gate tests.

The dedicated Vite config ignores dotenv files and replaces inherited public
and Supabase configuration. The backend points at loopback port 9; exact browser
API mocks handle expected requests. Unknown API contracts, external origins,
mutations, and browser errors fail acceptance. Service workers are blocked.
The Google Fonts stylesheet is fulfilled locally with empty CSS, and the public
card origin is set to loopback; neither depends on a live service.
An external E2E_BASE_URL is rejected, and existing servers are never reused.

The beneficiary is fictitious and labeled DO NOT PAY. The QR image request is
fulfilled with an inert labeled SVG, so acceptance checks visibility/loading,
not a real QR payload or payee. No upload, submit, payment, or database mutation
is performed. These results do not authorize a real beneficiary or release.

Builds use the usual ignored output directories; do not deploy acceptance build
output. Run the normal production build separately with authorized configuration
for release. Application source, payment validation, and release gates are not
modified by this harness.
