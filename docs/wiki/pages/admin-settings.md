# Admin settings

- Route: `/admin/settings`
- Entry: `src/pages/admin/settings/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Account tabs, defaulting to "email text": reservation email copy, a local QR generator, change password, and push notifications. `useTabs('email text')` keeps the selected tab in component state.

## Files

- `components/UpdatedEmailText.tsx` — load and save the reservation email.
- `components/CreateQRCode.tsx` — `qrcode.react` canvas from a text field, download only. No API.
- `components/ChangePassword.tsx` — current password plus the shared `PasswordRequirements` rules, then `updatePassword`. Fields use `RHFPasswordField`.
- `components/PushNotifications.tsx` — enable or disable Web Push for this device, and turn contact or shopping-feedback pushes on or off for that device. Uses `src/utils/pushNotifications.ts`.

## Data

- `getSetting` / `saveSetting` (`src/api/settings.ts`) with type `'emailText'`. Query key `QueryKey.reservationEmailText`.
- `updatePassword` in `src/api/account.ts`.
- `getPushPublicKey`, `savePushSubscription`, `getPushSubscription`, `updatePushSubscription`, and `deletePushSubscription` in `src/api/push.ts`.

## Constraints

QR content never leaves the browser. Password change uses the account API, not the Cognito `login` flow. The show/hide control on each password field stays available after browser autofill, and revealing a field shows the filled value. While the reservation email is loading, the card keeps its heading and shows a skeleton shaped like the editor toolbar and text area. Push is for contact messages and shopping feedback. After this device is enabled, Settings shows a switch for each type. Those switches apply only to this device. Turning a type off keeps the device subscribed. Directors cannot open Settings. iPhone and iPad need the installed Home Screen app. The production service worker is required, same as the rest of the PWA. Logout unsubscribes this device when a service worker registration exists.

## Touch also

- [../shared/auth.md](../shared/auth.md)
- [../shared/pwa.md](../shared/pwa.md)
- [admin-modify-user.md](admin-modify-user.md)
