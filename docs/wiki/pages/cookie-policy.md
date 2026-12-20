# Cookie policy

- Route: `/cookie-policy`
- Entry: `src/pages/legal/CookiePolicy.tsx`
- Layout / guard: `MainLayout`. The consent bar is mounted from `MainLayout` on every public page, including `/` and `/shop`, except in the installed standalone app.

## What it does

Static policy describing browser `localStorage` the site actually uses: `accessToken`, `pwaAccessToken`, `signedInAt`, `shopper`, `cart`, `timer`, `checkoutInfo`, `settings`, and `cookieConsent`. It states that this storage is required and that the site does not load third-party analytics or advertising scripts.

The consent bar (`src/layouts/main/CookieConsent.tsx`) stays visible until Accept writes `cookieConsent` = `accepted`. Accept does not turn storage on or off. Copy is in `src/locales/en/cookieConsent.json`.

## Files

- `src/pages/legal/LegalPage.tsx` — shared page shell.
- `src/layouts/main/CookieConsent.tsx` — fixed public bar. Sets `--cookie-bar-height` while open. Bottom padding includes `env(safe-area-inset-bottom)`.
- `src/constants/storageKeys.js` — `cookieConsent` key.

## Data

None. Consent is stored only in the browser.

## Constraints

Policy text is inline JSX. The "Last updated" line is hard-coded (December 20, 2026). The shared shell centers the copy in a 760px column. The bar is not shown on admin routes or in the installed standalone app.

## Touch also

- [privacy-policy.md](privacy-policy.md)
- [shopping.md](shopping.md)
- [../shared/routing.md](../shared/routing.md)
