# Reserve a spot

- Route: `/reserve/:eventId`
- Entry: `src/pages/public/reserveSpot/index.tsx`
- Layout / guard: `MainLayout`

## What it does

Books one time slot on an event. The header shows the event name, start–end, and description. Back returns to `/reservation`.

Until save succeeds, `MakeReservation` runs two steps: look up or enter the teacher, then pick a time. `makeReservation` strips `_id`, sends `createReservation` with `spotId`, `eventId`, and the time before `(`, then swaps in `SuccessScreen`. A thrown API error is returned as the message from `getApiErrorMessage`.

## Files

- `components/MakeReservation.tsx` — stepper. Step one can switch to `InputInfoForm`.
- `components/steps/FirstStep.tsx` — code lookup via `getShopper`.
- `components/InputInfoForm.tsx` — manual teacher fields. School names from `getSchoolsNames`.
- `components/SuccessScreen.tsx` — confirmation after save.

## Data

- `useGetData(\`${QueryKey.event}/${eventId}\`, () => getEvent({ id }))`. `availableSpots` is copied into local state on success.
- `createReservation` in `src/api/reservation.ts`.
- `getShopper` in `src/api/shopper.ts`.
- `getSchoolsNames` (`QueryKey.schools`) from the info form.

## Constraints

Time sent to the API is `selectedTime.split('(')[0].trim()`, so the slot label format matters. This page does not use `ShoppingContext`.

## Touch also

- [reservation.md](reservation.md)
- [reservation-info.md](reservation-info.md)
- [admin-modify-event.md](admin-modify-event.md)
