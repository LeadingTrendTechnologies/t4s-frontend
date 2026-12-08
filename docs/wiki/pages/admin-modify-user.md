# Create or edit an admin

- Routes: `/admin/user/new`, `/admin/user/:username/edit`
- Entry: `src/pages/admin/modifyUser/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open these paths.

## What it does

Create is an exact path match on `PATH_DASHBOARD.user.new`. Edit loads the account list and finds a case-insensitive username match. Missing account, or `canEditAccount` false, replaces the form with a message. Group options are the caller's assignable groups plus the account's current groups, minus `Owner`.

## Files

- `components/UserEditForm.tsx` — `createAccount` and `updateAccount`. Create includes password fields.
- `components/UserPasswordForm.tsx` — `setAccountPassword` for an existing user.

## Data

- `useGetData(QueryKey.accounts, getAccountList, { enabled: !isCreate })`
- Writes go through `src/api/account.ts`

## Constraints

Edit does not call a get-by-username endpoint. It filters the list. A username that exists only by a different encoding will show "Account not found."

Password fields use `RHFPasswordField`. The show/hide control stays in the field after the browser autofills a password, and revealing it shows that filled value.

## Touch also

- [admin-user-list.md](admin-user-list.md)
- [admin-settings.md](admin-settings.md)
- [../shared/permissions.md](../shared/permissions.md)
