# Contact

- Route: `/contact-us`
- Entry: `src/pages/public/contact/index.tsx`
- Layout / guard: `MainLayout`. The page is loaded through `Loadable`, same as the other public screens.

## What it does

Header shows the address (`useAddress`) and the contact email from `src/utils/getBaseInfo.ts`. Below that, a two-column layout: `ContactForm` and a map that loads only after the placeholder is within 200px of the viewport.

## Files

- `components/ContactForm.tsx` — also embedded on the FAQ page.
- `components/ContactMap.tsx` — lazy. Needs `VITE_GOOGLE_MAPS`.

## Data

- `sendContactEmail` in `src/api/email.ts` (`POST /email/contact`). The server stores the message for the admin Contacts inbox.
- `getSchoolsNames` (`QueryKey.schools`) for the school field.

## Constraints

`ContactForm` is shared with FAQs. Map height is fixed at 560px for the placeholder and the suspense fallback so the page does not jump.

## Touch also

- [faqs.md](faqs.md)
- [home.md](home.md)
- [admin-contact-list.md](admin-contact-list.md)
