# Admin settings

- Route: `/admin/settings`
- Entry: `src/pages/admin/settings/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Account tabs, defaulting to "email text": reservation email copy, a local QR generator, and change password. `useTabs('email text')` keeps the selected tab in component state.

## Files

- `components/UpdatedEmailText.tsx` — load and save the reservation email.
- `components/CreateQRCode.tsx` — `qrcode.react` canvas from a text field, download only. No API.
- `components/ChangePassword.tsx` — current password plus the shared `PasswordRequirements` rules, then `updatePassword`. Fields use `RHFPasswordField`.

## Data

- `getSetting` / `saveSetting` (`src/api/settings.ts`) with type `'emailText'`. Query key `QueryKey.reservationEmailText`.
- `updatePassword` in `src/api/account.ts`.

## Constraints

QR content never leaves the browser. Password change uses the account API, not the Cognito `login` flow. The show/hide control on each password field stays available after browser autofill, and revealing a field shows the filled value. While the reservation email is loading, the card keeps its heading and shows a skeleton shaped like the editor toolbar and text area.

## Touch also

- [../shared/auth.md](../shared/auth.md)
- [admin-modify-user.md](admin-modify-user.md)
