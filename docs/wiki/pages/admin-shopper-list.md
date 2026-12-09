# Teacher list

- Route: `/admin/shopper/list` (`/admin/shopper` redirects here)
- Entry: `src/pages/admin/shopperList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Table of teachers (shoppers): id, name, school, email, grade. "New Teacher" goes to `/admin/shopper/new`. Row edit goes to `/admin/shopper/:shopperId/edit`. The table can delete.

## Files

- `components/ShopperTable.tsx` — edit navigation and `deleteShopper`.
- `components/ShopperMobileRow.tsx` — small-screen row.

## Data

- `useGetData(QueryKey.shoppers, getShoppers)` in `src/api/shopper.ts`
- Delete: `useMutateData(deleteShopper, [QueryKey.shoppers])`

## Constraints

The same `getShoppers` query is reused when creating a transaction (`QueryKey.shoppers`, enabled only for new). Invalidating `shoppers` refreshes both. Search is hidden when the teacher list has no rows.

## Touch also

- [admin-modify-shopper.md](admin-modify-shopper.md)
- [admin-modify-transaction.md](admin-modify-transaction.md)
