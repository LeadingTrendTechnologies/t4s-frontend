# Contact detail

- Route: `/admin/contact/:id`
- Entry: `src/pages/admin/contactDetail/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Shows the sender, original message, and stored replies. Staff replies show the staff username. Contact replies show the contact name. Opening the page marks the contact read. Staff can send a reply, which emails the original sender, or delete the contact and return to the list.

## Data

- `useGetData([QueryKey.contact, id], () => getContact(id))`
- `replyToContact` and `deleteContact` in `src/api/contacts.ts`
- Successful reply or delete invalidates `QueryKey.contactList` and `QueryKey.contactUnreadCount`

## Constraints

A blank reply is not sent. Delete uses the same confirm dialog as the list. Incoming replies from the sender appear in this thread after the server reads the Gmail sender inbox. A copy still goes to the organization email.

## Touch also

- [admin-contact-list.md](admin-contact-list.md)
