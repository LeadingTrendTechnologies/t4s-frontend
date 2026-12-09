# Admin dashboard

- Route: `/admin/dashboard`
- Entry: `src/pages/admin/dashboard/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors are redirected away from this path.

## What it does

Three download cards. One column on small screens, two from `sm`, and three from `md`. Each card is at most 400px wide and only as tall as its content. Each card fetches data and builds a file in the browser.

## Files

- `components/DownloadReport.tsx` — month range, `generateItemReport`, workbook via `src/utils/itemReportWorkbook.ts`.
- `components/DownloadReservations.tsx` — event picker, `getEventReservationList`, PDF via `src/utils/reservationPdf.ts`.
- `components/DownloadTransactions.tsx` — past event, `downloadPastEvent` plus `getEvents`, PDF via `src/utils/pastEventPdf.ts`.

## Data

- Report: `queryClient.fetchQuery([QueryKey.itemReport, start, end], () => generateItemReport(...))` in `src/api/inventory.ts`. Dates are `MM/yyyy`. File is `Report.xlsx`.
- Reservations: `useGetData(QueryKey.events, getEvents)`, then `fetchQuery([QueryKey.reservations, eventId], () => getEventReservationList(eventId))`.
- Transactions: `useGetData(QueryKey.pastEvents, () => getEvents({ after, before, sort: 'desc' }))` for events in the last two years ending yesterday, then `fetchQuery([QueryKey.pastEventTransactions, eventId], () => downloadPastEvent(eventId))`.

## Constraints

The on-screen Reports page uses the same `generateItemReport` helper but renders tables instead of a file. Directors never see this dashboard; they land on the transaction list.

The workbook and PDF builders load when a download starts, not when the dashboard opens.

## Touch also

- [admin-reports.md](admin-reports.md)
- [admin-reservation-list.md](admin-reservation-list.md)
- [../shared/permissions.md](../shared/permissions.md)
