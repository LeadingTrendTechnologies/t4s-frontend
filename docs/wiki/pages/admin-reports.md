# Admin reports

- Route: `/admin/reports`
- Entry: `src/pages/admin/reports/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Item report for a preset range: current month, last 3 months, last 6 months, or the current calendar year. Summary cards show the range, total cost, and students impacted. Two tables list items (with a client-side name search) and schools.

## Data

- `useGetData([QueryKey.itemReport, startDate, endDate], () => generateItemReport(startDate, endDate))`
- `generateItemReport` in `src/api/inventory.ts`
- Range dates are `MM/yyyy`, built in this file (`rangeDates`). "Last 3 months" subtracts 2 months from the current month, "last 6" subtracts 5.

## Constraints

Loading and error replace the tables. Search only filters items already returned; it does not refetch. Search is hidden when the item list is empty. The dashboard download uses the same API and a different UI.

## Touch also

- [admin-dashboard.md](admin-dashboard.md)
