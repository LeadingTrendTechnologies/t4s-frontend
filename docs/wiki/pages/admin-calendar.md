# Admin events

- Route: `/admin/calendar`
- Entry: `src/pages/admin/calendar/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Event cards for staff. "New Event" goes to `/admin/calendar/event/new`. A card links to `/admin/calendar/event/:id`. Empty copy is "No events created".

## Files

- `src/pages/public/reservation/components/EventCardList.tsx` with a custom `to`.

## Data

- `useGetData(QueryKey.adminEvents, () => getEvents({}))` in `src/api/events.ts`

## Constraints

The public event list uses `QueryKey.events` and the same card component. `getEvents({})` still applies the function's default sort (`asc`).

## Touch also

- [reservation.md](reservation.md)
- [admin-modify-event.md](admin-modify-event.md)
