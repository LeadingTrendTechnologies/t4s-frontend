# Create or edit a school

- Routes: `/admin/school/new`, `/admin/school/:id/edit`
- Entry: `src/pages/admin/modifySchool/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open these paths.

## What it does

Create is an exact path match on `PATH_DASHBOARD.school.new`. Edit finds the school by `_id` in the list. A missing id shows "School not found." Delete is on the edit header, confirms, then `deleteSchool` and returns to the list.

## Files

- `components/SchoolForm.tsx` — `createSchool` and `updateSchool`.

## Data

- `useGetData(QueryKey.schoolList, getSchoolList, { enabled: !isCreate })`
- Delete mutation invalidates `QueryKey.schoolList` and `QueryKey.schools`

## Constraints

There is no get-by-id call. The form only appears once the list contains that `_id`.

## Touch also

- [admin-school-list.md](admin-school-list.md)
- [faqs.md](faqs.md)
- [admin-modify-shopper.md](admin-modify-shopper.md)
