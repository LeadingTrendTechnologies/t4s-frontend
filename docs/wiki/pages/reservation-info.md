# Shopper reservations

- Route: `/shopper-reservations/:id`
- Entry: `src/pages/public/reservationInfo/index.tsx`
- Layout / guard: `MainLayout`

## What it does

Public page for one teacher's upcoming reservations, opened by id in the URL. The header is the teacher's first name, a generic fetch error ("check the code in the url"), or the connection-error copy. The list renders only when the query succeeds.

## Files

- `components/ReservationDisplay.tsx` — list of reservations.
- `components/ReservationInfo.tsx` — change time or delete one row.

## Data

- `useGetData([QueryKey.shopperReservations, id], () => getShopperReservations(id), { enabled: !!id })` in `src/api/shopper.ts`.
- Row edits: `updateEventReservation` and `deleteEventReservation` in `src/api/events.ts`. Spot choices come from `getEventAvailableSpots`.

## Constraints

Connection failures use `isConnectionError` / `getConnectionErrorMessage` and skip the list. A bad id still shows the error header rather than an empty list. Each reservation row keeps Edit and Delete inside the accordion header, so that header renders as a `div` rather than a button.

## Touch also

- [reserve-spot.md](reserve-spot.md)
- [admin-reservation-list.md](admin-reservation-list.md)
