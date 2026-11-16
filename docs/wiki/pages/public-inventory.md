# Public inventory

- Route: `/inventory`
- Entry: `src/pages/public/inventory/index.tsx`
- Layout / guard: `MainLayout`

## What it does

In-stock item list for visitors. Header uses the `inventory` namespace. The table is the admin `InventoryTable` with public columns: name, amount, limit, location keys, description. No edit actions.

## Files

- Table: `src/pages/admin/inventory/components/InventoryTable.tsx` (shared with the admin list; `isEditable` is omitted here).

## Data

- `useGetData(QueryKey.userInventory, () => getInventory({ onlyInStock: true }))`
- `getInventory` in `src/api/inventory.ts` (`GET /item/list`)

## Constraints

Admin list uses `QueryKey.adminInventory` and `onlyInStock: false`. A column or table change here also hits the admin screen. Do not turn on `isAdmin` or `isEditable` for this route. Search is hidden when there are no in-stock items.

## Touch also

- [admin-inventory.md](admin-inventory.md)
- [shopping.md](shopping.md) (scanner also calls `getInventory` by location)
