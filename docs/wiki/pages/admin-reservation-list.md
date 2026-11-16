# Admin reservation list

- Route: `/admin/reservation`
- Entry: `src/pages/admin/reservationList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Reservations for one event. The event defaults to the first returned event, or stays on the user's pick when that event is still in the list. The table is delete-only. Delete confirms, calls the API, refetches, and snackbars success. Connection errors skip the extra error snackbar.

## Files

- Table: `src/pages/public/reserveSpot/components/ReservationTable.tsx` with `deleteOnly` and `isEditable`.

## Data

- `useGetData(QueryKey.events, getEvents)`
- `useGetData([QueryKey.reservations, activeEventId], () => getEventReservationList(activeEventId), { enabled, staleTime: Infinity })`
- `deleteEventReservation(activeEventId, shopperId)` in `src/api/events.ts`

## Constraints

`staleTime: Infinity` means switching back to an event does not refetch until delete calls `refetchReservations` or the query is invalidated. Public reservation editing uses the same event reservation APIs from `/shopper-reservations/:id`.

## Touch also

- [reservation-info.md](reservation-info.md)
- [admin-dashboard.md](admin-dashboard.md)
- [admin-calendar.md](admin-calendar.md)
