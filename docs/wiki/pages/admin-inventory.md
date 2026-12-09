# Admin inventory

- Route: `/admin/inventory/list` (`/admin/inventory` redirects here)
- Entry: `src/pages/admin/inventory/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

All items, including out of stock. "New Item" goes to `/admin/inventory/new`. The table is editable: row edit, delete, and a cart download. Search is stored under `inventory-search`.

## Files

- `components/InventoryTable.tsx` — shared with public inventory. Admin passes `isEditable` and `isAdmin`.
- `components/MobileInventoryRow.tsx` — small-screen row.

## Data

- `useGetData(QueryKey.adminInventory, () => getInventory({ onlyInStock: false }))`
- `deleteItem` and `downloadCart` in `src/api/inventory.ts`, called from the table.

## Constraints

Public `/inventory` uses this same table component with `QueryKey.userInventory` and `onlyInStock: true`. Column or delete-button changes need both notes. Search is hidden when the item list is empty. The cart download stays.

## Touch also

- [public-inventory.md](public-inventory.md)
- [admin-modify-item.md](admin-modify-item.md)
