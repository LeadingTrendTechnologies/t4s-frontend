# Transaction list

- Route: `/admin/transaction/list` (`/admin/transaction` redirects here)
- Entry: `src/pages/admin/transactionList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. This is the only admin area directors can open.

## What it does

Lists transactions. "New Transaction" goes to `/admin/transaction/new`. Refresh calls `refetchTransactions`. The query refetches on window focus, unlike the app default.

## Files

- `components/TransactionTable.tsx` — row opens `/admin/transaction/:id`. Delete calls `deleteTransaction`.

## Data

- `useGetData(QueryKey.getTransactions, getTransactions, { refetchOnWindowFocus: true })`
- `getTransactions` in `src/api/transactions.ts` (items omitted unless `includeItems` is set; this page does not set it)

## Constraints

Directors have no other nav items. A change that assumes dashboard access will not run for them.

## Touch also

- [admin-modify-transaction.md](admin-modify-transaction.md)
- [../shared/permissions.md](../shared/permissions.md)
