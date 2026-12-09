# Public events

- Route: `/reservation`
- Entry: `src/pages/public/reservation/index.tsx`
- Layout / guard: `MainLayout`

## What it does

Lists upcoming events as cards. Copy is the `reservation` namespace, including a subtitle that inserts a `<br>` through `Trans`. Each card links to `/reserve/:eventId` and shows a bottom-right “click to reserve a spot” label with an arrow (`showReserveHint`). Empty state asks for detail (`showEmptyDetail`).

## Files

- `components/EventCardList.tsx` — list, loading, and empty state. Shared with the admin calendar.
- `components/EventCard.tsx` — one card. Default link is `PATH_PAGE.reserve`. The reserve hint is off unless `showReserveHint` is set.

## Data

- `useGetData(QueryKey.events, getEvents)` in `src/api/events.ts`

## Constraints

Admin calendar passes its own `to` and `emptyMessage`, and uses `QueryKey.adminEvents`. It does not pass `showReserveHint`. Changing `EventCard` or `EventCardList` changes both screens.

## Touch also

- [reserve-spot.md](reserve-spot.md)
- [admin-calendar.md](admin-calendar.md)
