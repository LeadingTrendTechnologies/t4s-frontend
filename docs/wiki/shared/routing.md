# Routing, layouts, and guards

- Source: `src/routes/index.tsx`, `src/routes/paths.ts`, `src/layouts`, `src/guards`
- App shell: `src/App.tsx` wraps the router in React Query and `ShoppingProvider`

## What it does

`useRoutes` in `src/routes/index.tsx` is the route table. Path constants live in `src/routes/paths.ts`. Screens, including login and contact, are `Loadable` (lazy plus a `LoadingScreen`).

## Layouts

- `MainLayout` (`src/layouts/main`): public pages, including `/login`. Header always. Footer is hidden on `/` and `/shop`.
- `DashboardLayout` (`src/layouts/dashboard`): every `/admin` child. The left nav (`NavbarVertical`) pins Logout to the bottom. It calls `useAuth().logout` and goes to `/login`. The header account menu still has Logout. Directors have no left nav, so they sign out from that menu.
- `LogoOnlyLayout`: `/coming-soon`, `/maintenance`, `/500`, `/404`.

## Guards

- `AuthGuard`: `/admin`. Waits for auth init, then lazy-loads `Login` and renders it in place when signed out. The fallback is `LoadingScreen`. After sign-in it returns to the requested path.
- `AdminAccessGuard`: inside `AuthGuard`. No Cognito group renders `src/pages/Page403.tsx`. A director off the transaction path is sent to `/admin/transaction/list`.
- `GuestGuard`: `/login` only. A signed-in user is sent to `/admin`.

## Constraints

`/admin` index redirects to `PATH_AFTER_LOGIN` in `src/config.ts` (`/admin/dashboard`). Unknown URLs under the logo-only layout and the final catch-all both go to `/404`.

`ShoppingProvider` wraps the whole router, so the public header (`src/layouts/main/MenuMobile.tsx`) can read the shop timer and scanner. Shop session behavior is in [pages/shopping.md](../pages/shopping.md).

Public pages show a cookie consent bar from `src/layouts/main/CookieConsent.tsx` until `cookieConsent` in localStorage is `accepted`. The bar is not mounted on admin routes. While it is open, pages that show the footer add bottom padding so the bar does not cover it, and the shop checkout bar sits above it.

## Touch also

- [auth.md](auth.md)
- [permissions.md](permissions.md)
- [pages/status.md](../pages/status.md)
