# Login

- Route: `/login`
- Entry: `src/pages/login/index.tsx`
- Layout / guard: `MainLayout` plus `GuestGuard`. A signed-in user is redirected to `/admin`. Unsigned visits to `/admin` render this form in place via `AuthGuard` without changing the URL.

## What it does

Username and password form. The tooltip shows the auth `method` (`cognito`). Submit calls `login` from `useAuth`.

## Files

- `components/LoginForm.tsx` — Yup (`login` namespace), react-hook-form, `login(username, password)`.

## Data

Cognito only. See [../shared/auth.md](../shared/auth.md). No app API login call.

## Constraints

`GuestGuard` sends an authenticated user to `PATH_DASHBOARD.root`, which then redirects to `/admin/dashboard`. Directors are bounced from that dashboard to the transaction list by `AdminAccessGuard`.

## Touch also

- [../shared/auth.md](../shared/auth.md)
- [../shared/routing.md](../shared/routing.md)
- [../shared/permissions.md](../shared/permissions.md)
