# School list

- Route: `/admin/school/list` (`/admin/school` redirects here)
- Entry: `src/pages/admin/schoolList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Schools with name, liaison name, and liaison email. Blank liaison fields display `N/A`. "New School" goes to `/admin/school/new`. The table edits and deletes.

## Files

- `components/SchoolTable.tsx` — edit uses `PATH_DASHBOARD.school.edit(id)`. Delete calls `deleteSchool` and invalidates `QueryKey.schoolList` and `QueryKey.schools`.
- `components/SchoolMobileRow.tsx`

## Data

- `useGetData(QueryKey.schoolList, getSchoolList)` in `src/api/schools.ts`

## Constraints

Public forms use `getSchoolsNames` and `QueryKey.schools` (names only). Deleting a school should invalidate both keys, which the table already does. Search is hidden when the school list has no rows.

## Touch also

- [admin-modify-school.md](admin-modify-school.md)
- [contact.md](contact.md)
- [reserve-spot.md](reserve-spot.md)
