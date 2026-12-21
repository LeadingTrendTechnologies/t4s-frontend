# Admin permissions and nav

- Route access: `src/hooks/usePermissions.ts`, enforced by `src/guards/AdminAccessGuard.tsx`
- Account editing: `src/hooks/accountPermissions.ts`
- Nav: `src/layouts/dashboard/navbar/NavConfig.tsx` (`useNavConfig`)

## What it does

Cognito `user.groups` drives both hooks.

`usePermissions`:

- `hasGroup` is true when the user has any group. `AdminAccessGuard` shows `src/pages/Page403.tsx` when it is false.
- `isDirector` matches `Director` or `Directors`.
- `canAccessAdminPath` allows a director only on paths under `/admin/transaction`. Anything else redirects to `/admin/transaction/list`.
- `homePath` is `/admin/transaction/list` for a director and `/admin` for everyone else. Sign-in and standalone redirects use that path.

`useNavConfig` uses the same director check. Directors see only the Transactions item. Everyone else sees Dashboard, Reports, Settings, Contacts, Admin, Events, Inventory, Reservations, Schools, Teachers, and Transactions. Contacts shows an unread count when any stored message is unread. That unread count reloads every 20 seconds, which also lets the server pick up new sender replies and send the contact push. In the installed standalone PWA, that staff nav also includes Shop (`/shop`). Directors do not get Shop.

`useAccountPermissions` is for the admin-user screens, not for hiding nav:

- Owner can manage any account and can assign Chairman, Co-Chairman, and Director.
- Chairman can edit and assign Co-Chairman and Director.
- Co-Chairman can edit and assign Director.
- A caller cannot delete their own account (`canDeleteAccount`).
- The edit form drops `Owner` from the group options.

## Touch also

- [routing.md](routing.md)
- [pages/admin-user-list.md](../pages/admin-user-list.md)
- [pages/admin-modify-user.md](../pages/admin-modify-user.md)
- [pages/admin-transaction-list.md](../pages/admin-transaction-list.md)
