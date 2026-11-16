# Admin user list

- Route: `/admin/user/list` (`/admin/user` redirects here)
- Entry: `src/pages/admin/userList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Cognito accounts: first name, last name, username, groups. "New Admin" shows only when `assignableGroups.length > 0`. The table edits and deletes within the caller's rights.

## Files

- `components/UserTable.tsx` — edit goes to `PATH_DASHBOARD.user.edit(username)`. Delete uses `deleteAccount` and `canDeleteAccount`.
- `components/UserMobileRow.tsx`

## Data

- `useGetData(QueryKey.accounts, getAccountList)` in `src/api/account.ts`

## Constraints

Who can create, edit, or delete is `useAccountPermissions`, not `usePermissions`. Owner is not in the assignable list for the New button's gate; Owner still gets Chairman, Co-Chairman, and Director. See [../shared/permissions.md](../shared/permissions.md). Search is hidden when the account list has no rows.

## Touch also

- [admin-modify-user.md](admin-modify-user.md)
- [../shared/permissions.md](../shared/permissions.md)
