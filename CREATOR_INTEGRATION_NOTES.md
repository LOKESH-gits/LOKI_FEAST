# LOKI_FEAST Creator Studio Integration

Created by LOKESH B

## Overview
Creator Studio connects LOKI_FEAST to LOKI_AUTH for authorized recipe, collection and creator-profile management.

Published recipes are retrieved from LOKI_AUTH and merged into the main recipe catalogue. Built-in recipes and local family recipes are preserved.

## Included functionality
- Creator sign-in, role verification, session restoration and logout.
- Same-origin Netlify `/auth-api/*` proxy.
- Cookie-backed requests and CSRF protection.
- Recipe draft saving, publishing and online deletion.
- Collection draft saving, publishing and online deletion.
- Creator profile publishing.
- Public recipe, collection and profile retrieval.
- Published recipes merged into `LF.S.recipes`.
- Existing local recipes preserved during remote refresh.
- Imported remote recipes marked for replacement during later refreshes.

## Public API
- `GET /auth-api/feast/recipes`
- `GET /auth-api/feast/collections`
- `GET /auth-api/feast/profile`

Remote recipes are mapped into the app's recipe structure. Existing local recipes with matching IDs are retained rather than duplicated.

## Photo handling
Local Base64/device photos remain local. Remote publishing requires an HTTPS image URL accepted by the LOKI_AUTH API. The integration does not silently remove photos or upload them to an unconfigured storage provider.

## Netlify configuration
`netlify.toml` proxies `/auth-api/*` to `https://loki-auth.onrender.com/api/:splat`.

The proxy keeps browser requests on the LOKI_FEAST origin. The service worker has a no-cache header, and basic security headers are configured.

## LOKI_AUTH production configuration
In Render, include `https://loki-feast.netlify.app` in `TRUSTED_ORIGINS`. Preserve other required origins. Keep the production HTTPS `BASE_URL`, secure cookie settings, database and application secret configured.

The same-origin proxy does not require browser cross-origin credentialed CORS requests.

## Build
Edit source files rather than generated `index.html`.

Run `python3 build.py pwa` to rebuild the application. The build includes `src/integration.js` and initializes Creator integration after `LF.boot()`.

## Local verification
The following checks have passed during this review:
- `node --check src/integration.js`
- `node tests/logic.test.js`
- `python3 build.py pwa`
- `git diff --check`

The browser-based PWA test has not been verified because Playwright is not installed in this environment.

## Deployment verification still required
After an approved deployment, verify:
1. Public recipe API response.
2. Published recipe visibility in the main catalogue.
3. Recipe photo, details and cooking steps.
4. Creator sign-in, session restoration and logout.
5. Publishing and deleting content updates the public catalogue.

No deployment is performed by this documentation update.
