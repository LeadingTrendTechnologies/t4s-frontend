# Login

- Route: `/login`
- Entry: `src/pages/login/index.tsx`
- Layout / guard: `MainLayout` plus `GuestGuard`. A signed-in user is redirected to `/admin`. Unsigned visits to `/admin` render this form in place via `AuthGuard` without changing the URL.

## What it does

Username and password form. The tooltip shows the auth `method` (`cognito`). Submit calls `login` from `useAuth`. The installed PWA also opens this screen. In standalone, `PwaStandaloneGuard` shows only `LoadingScreen` until auth restore finishes, then either `GuestGuard` redirects a signed-in user or this form appears. After a successful PWA sign-in, that installed app stays signed in until Logout. A website sign-in still ends after 30 days. In standalone, the public menu, marketing footer, cookie consent bar, and teacher reservation link stay hidden.

## Files

- `components/LoginForm.tsx` — Yup (`login` namespace), react-hook-form, `login(username, password)`.

## Data

Cognito only. See [../shared/auth.md](../shared/auth.md). No app API login call.

## Constraints

`GuestGuard` sends an authenticated user to `homePath` from `usePermissions`: `/admin` for staff, or `/admin/transaction/list` for a director. Staff `/admin` then redirects to `/admin/dashboard`. `AdminAccessGuard` still sends a director off any non-transaction admin path to the transaction list. The website `/login` form still renders immediately while auth restore is in progress.

## Touch also

- [../shared/auth.md](../shared/auth.md)
- [../shared/routing.md](../shared/routing.md)
- [../shared/permissions.md](../shared/permissions.md)
- [../shared/pwa.md](../shared/pwa.md)
