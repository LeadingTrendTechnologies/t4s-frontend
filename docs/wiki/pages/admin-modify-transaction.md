# Create or edit a transaction

- Routes: `/admin/transaction/new`, `/admin/transaction/:id`
- Entry: `src/pages/admin/modifyTransaction/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors can open these paths.

## What it does

`pathname.includes('new')` chooses create. Create loads the teacher list so the user can pick a shopper. Edit loads one transaction. `TransactionDetails` saves, updates, and deletes. Back returns to the list. Empty edit state uses `defaultTransaction`.

## Files

- `components/TransactionDetails.tsx` — `createTransaction`, `updateTransaction`, `deleteTransaction`.
- `components/SelectShopperDialog.tsx` and `TransactionShopperInfo.tsx` — teacher on the transaction.
- `defaultTransaction.ts` — blank transaction.

## Data

- Shoppers: `useGetData(QueryKey.shoppers, getShoppers, { enabled: isNew })`
- Transaction: `useGetData([QueryKey.transaction, id], () => getTransaction(id), { enabled: !!id && !isNew, defaultData: defaultTransaction })`

## Constraints

Create does not call `getTransaction`. Edit does not load the full shopper list. Item rows on save are mapped in `TransactionDetails` (bin and description cleared on create).

## Touch also

- [admin-transaction-list.md](admin-transaction-list.md)
- [admin-shopper-list.md](admin-shopper-list.md)
