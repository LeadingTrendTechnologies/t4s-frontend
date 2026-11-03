# Create or edit an item

- Routes: `/admin/inventory/new`, `/admin/inventory/:id`
- Entry: `src/pages/admin/modifyItem/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open these paths.

## What it does

`pathname.includes('new')` chooses create. Edit loads the item in `useEffect` via `getItem(id)` into local state (not `useGetData`). The form owns save and delete. Back returns to the list.

## Files

- `components/ProductNewEditForm.tsx` — `createItem`, `updateItem`, and `deleteItem` from `src/api/inventory.ts`. Both writes take the item and a `locations` map.

## Data

- `getItem(id)` on edit only. Blank item state is in this file (`limit`, `retail`, and `minimum` start as `null`).

## Constraints

The effect depends on `isNew`, not `id`. Opening a different item id without a remount will not refetch. List cache key is `QueryKey.adminInventory`; this page does not use it.

## Touch also

- [admin-inventory.md](admin-inventory.md)
