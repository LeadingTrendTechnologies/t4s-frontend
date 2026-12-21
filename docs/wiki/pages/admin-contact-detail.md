# Contact detail

- Route: `/admin/contact/:id`
- Entry: `src/pages/admin/contactDetail/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. Directors cannot open this path.

## What it does

Shows the sender details, then the conversation as a text-message thread. The original request is the first contact bubble on the left. Each later message is its own bubble: contact messages on the left with the contact name, staff replies on the right with the staff username. Contact bubbles omit quoted email history such as Gmail `On … wrote:` blocks. While the contact is loading, the page shows a skeleton shaped like the details card, conversation bubbles, and reply composer. Opening the page marks the contact read. Staff can send a reply, which emails the original sender, or delete the contact and return to the list.

## Data

- `useGetData([QueryKey.contact, id], () => getContact(id))`, refreshed every 20 seconds so a new sender reply can appear while the page stays open
- `replyToContact` and `deleteContact` in `src/api/contacts.ts`
- Successful reply or delete invalidates `QueryKey.contactList` and `QueryKey.contactUnreadCount`

## Constraints

A blank reply is not sent. Delete uses the same confirm dialog as the list. Incoming replies from the sender appear in this thread after the server reads the Gmail sender inbox. The open conversation reloads every 20 seconds. A copy still goes to the organization email.

## Touch also

- [admin-contact-list.md](admin-contact-list.md)
