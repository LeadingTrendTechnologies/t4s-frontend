# Create or edit an event

- Routes: `/admin/calendar/event/new`, `/admin/calendar/event/:id`
- Entry: `src/pages/admin/modifyEvent/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open these paths.

## What it does

`pathname.includes('new')` chooses create. Edit loads `getEvent({ id, showAdminFields: true })` and stores `start` and `end` as `Date`s. The header delete button is edit-only. Confirm copy warns when `reservationCount` is greater than 0 and says those teachers are emailed. Success invalidates event queries and returns to `/admin/calendar`.

## Files

- `components/EventForm.tsx` — `createEvent` and `updateEvent`.

## Data

- `getEvent` / `deleteEvent` in `src/api/events.ts`
- After save or delete, invalidates `QueryKey.adminEvents`, `QueryKey.events`, and `QueryKey.pastEvents`

## Constraints

Load is a `useEffect` on `isNew` and `id`, not `useGetData`. Public reserve uses `getEvent` without `showAdminFields`.

## Touch also

- [admin-calendar.md](admin-calendar.md)
- [reserve-spot.md](reserve-spot.md)
- [admin-dashboard.md](admin-dashboard.md)
