# Contact list

- Route: `/admin/contact/list` (`/admin/contact` redirects here)
- Entry: `src/pages/admin/contactList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Stored contact-form messages, newest first. Columns are status, name, school, email, a short message preview, and received time. Unread rows show `Unread`, including a contact that replied after staff last opened it. Search filters the loaded rows. Opening a row goes to `/admin/contact/:id`. Delete asks for confirmation, then calls `deleteContact`. A failed list load shows the API error instead of an empty table.

## Files

- `components/ContactTable.tsx` — view uses `PATH_DASHBOARD.contact.view(id)`. Delete invalidates `QueryKey.contactList` and `QueryKey.contactUnreadCount`.
- `components/ContactMobileRow.tsx`

## Data

- `useGetData(QueryKey.contactList, getContactList)` in `src/api/contacts.ts`, refreshed every 20 seconds

## Constraints

Directors do not see Contacts in the nav. Search is hidden when the list has no rows. Data-deletion requests use the public contact API, so they appear in this inbox. The list reloads every 20 seconds so a sender reply can show up without leaving the page.

## Touch also

- [admin-contact-detail.md](admin-contact-detail.md)
- [contact.md](contact.md)
