# Create or edit a teacher

- Routes: `/admin/shopper/new`, `/admin/shopper/:userId/edit`
- Entry: `src/pages/admin/modifyShopper/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open these paths.

## What it does

One screen for create and edit. Edit is `pathname.includes('edit')`. The form gets `currentShopper` only when editing. Edit also lists that teacher's past transactions under the form. Back returns to the teacher list.

## Files

- `components/ShopperNewEditForm.tsx` — `createUser`, `updateUser`, and `deleteShopper` from `src/api/shopper.ts`. School dropdown uses school names.
- `components/ShopperPastTransactions.tsx` — read-only list from the shopper payload.

## Data

- `useGetData([QueryKey.shopper, userId], () => getShopper({ shopperId: userId, showAdminFields: true }), { enabled: !!userId })`
- Response shape: `{ shopper, transactions }`. Create still mounts the query only when `userId` is set; the page supplies `defaultData` so the heading can render.

## Constraints

`showAdminFields: true` is what distinguishes this load from the public code lookup. Do not drop it when editing.

## Touch also

- [admin-shopper-list.md](admin-shopper-list.md)
- [shopping.md](shopping.md)
- [reserve-spot.md](reserve-spot.md)
