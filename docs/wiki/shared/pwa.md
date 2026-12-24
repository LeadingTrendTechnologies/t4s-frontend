# PWA

- Source: `vite.config.mts`, `src/sw.ts`, `public/manifest.json`, `index.html`, `src/components/PwaUpdatePrompt.tsx`, `src/components/PwaStandaloneGuard.tsx`, `src/layouts/dashboard/header/PwaInstallMenuItem.tsx`
- Hosting: `vercel.json` rewrites SPA routes and sends `Cache-Control: no-cache` for `sw.js`, `manifest.json`, and `registerSW.js`

## What it does

The production build registers a service worker. The install manifest launches at `/login`. Until auth restore finishes, standalone `/login` shows only `LoadingScreen`. Signed-in staff go to `/admin` through `GuestGuard`. Signed-in directors go to `/admin/transaction/list`. After that wait, login stays the username and password form. After a staff member signs in inside the installed app, that PWA session stays until they tap Logout, including across closes and restarts. The regular website keeps its 30-day session length. The PWA keeps refreshing until Logout or Cognito rejects the refresh token. That can last 10 years only after the app client refresh-token lifetime is 3650 days; the website still signs out at 30 days. After sign-in, the account menu offers Install app when the browser is not already running as a standalone PWA. If Chromium has fired `beforeinstallprompt`, the click opens the install dialog. Otherwise the click opens a modal with numbered install steps for the current phone or browser only. The steps use plain language, say where to look, and end with how to open the installed app. Safari on iPhone starts with the three stacked lines on the left of the address bar, then Share. Desktop Chrome and Edge, and Chrome, Edge, Firefox, and Samsung Internet on Android, have separate steps. Edge, Chrome, and Firefox on iPhone or iPad use their own steps, not Safari’s. The modal stays open until Close.

In the installed standalone app, public pages redirect to `/login`, or to the signed-in home path. Allowed standalone paths are `/login`, `/admin`, the legal pages linked from cookie consent, and staff `/shop` plus `/checkout-success`. Unsigned visits to those shop routes go to `/login`. Directors who open shop are sent to the transaction list. The public header menu, marketing footer, and cookie consent bar stay hidden in standalone. On standalone shop and checkout success, the header shows Admin (and the logo) back to `/admin`, plus the shop timer and Scan bin controls. After checkout, `/checkout-success` stays open in the installed app and the receipt offers Back to Admin and Shop again.

`vite-plugin-pwa` uses `strategies: 'injectManifest'`, `registerType: 'prompt'`, and `injectRegister: false`. The source worker is `src/sw.ts`. `PwaUpdatePrompt` registers the worker on every visit. When a new version is waiting in the installed standalone app, it shows a persistent snackbar with Reload. If a shop timer is still active, the snackbar waits until that session ends. The installed app also checks for a waiting worker when it becomes visible again. The regular website does not show that snackbar; it activates the waiting worker and reloads, and holds that reload while a shop timer is active.

Workbox precaches CSS, HTML, and `.woff2`. Hashed `/assets/*.js` chunks are cached on first visit. API, Cognito, and AppSync stay network-only. The worker also shows a notification for a push payload and opens the payload URL when that notification is clicked. A contact push opens `/admin/contact/:id`. If no window can navigate to that URL, the worker opens a new window there.

## Files

- `public/manifest.json` — name, `start_url` `/login`, brand `theme_color` `#E3642C`, splash `background_color` `#193363`, any + maskable icons. Home-screen icons use the secondary blue `#193363` background, with the leaf-and-seal mark centered.
- `index.html` — manifest link, iOS standalone tags, `viewport-fit=cover`.
- `src/utils/pwaInstall.ts` — captures `beforeinstallprompt` at startup (`src/index.tsx`).
- `src/utils/cognitoAuth.ts` — namespaced Cognito storage for the installed app, website session timestamp, and a one-time copy of an existing standalone session.
- `src/layouts/dashboard/header/PwaInstallMenuItem.tsx` — Install app in the signed-in account menu. Hidden when signed out or already standalone. Uses the Chromium prompt when it is available, otherwise opens the install instructions modal.
- `src/layouts/dashboard/header/PwaInstallDialog.tsx` — install steps for the detected phone or browser. Mounted from `AccountPopover` so it stays open after the account menu closes.
- `src/components/PwaStandaloneGuard.tsx` — keeps the installed app on login, admin, legal pages, and signed-in shop checkout. On standalone `/login`, it shows `LoadingScreen` until auth is initialized.
- `src/layouts/dashboard/navbar/NavConfig.tsx` — adds Shop to the admin nav only in standalone.
- `src/layouts/main/StandaloneShopControls.tsx` — Admin, timer, and Scan bin on standalone shop pages.
- `src/sw.ts` — injectManifest worker: precache, JS chunk cache, `SKIP_WAITING`, push display, and notification click.
- `src/components/PwaUpdatePrompt.tsx` — registers the worker. In standalone, shows the update snackbar. On the website, applies a waiting update without that snackbar. Mounted in `src/App.tsx` inside `ShoppingProvider`.
- Layouts pad `env(safe-area-inset-*)` on public/admin headers, dashboard main, the cookie bar, the shop checkout bar, and snackbars so toasts sit below the status bar.

## Constraints

This is install and standalone polish. Inventory, reservations, and checkout still need the network. There is no offline API cache or background sync. An offline PWA launch can keep the staff member signed in, but admin screens still need the network. Push is opt-in for non-director admins on Admin Settings. On iPhone or iPad, push works only in the installed Home Screen app. iPhone users who install from Safari sign in once inside the Home Screen app, because that storage is separate from Safari.

## Touch also

- [routing.md](routing.md)
- [auth.md](auth.md)
- [../pages/login.md](../pages/login.md)
- [../pages/shopping.md](../pages/shopping.md)
- [../pages/admin-settings.md](../pages/admin-settings.md)
