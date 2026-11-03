# FAQs

- Route: `/faqs`
- Entry: `src/pages/public/faqs/index.tsx`
- Layout / guard: `MainLayout`

## What it does

FAQ accordion plus the shared contact form. Questions are built in `useGetFaq` from the `faq` namespace. School names are passed in so answers can list them.

## Files

- `components/FaqsList.tsx` — loads schools, then `useGetFaq`.
- `hooks/useGetFaq.tsx` — question copy. No HTTP of its own.
- Contact column: `src/pages/public/contact/components/ContactForm.tsx`.

## Data

- `useGetData(QueryKey.schools, getSchoolsNames)` in `FaqsList`.
- Contact submit is `sendContactEmail` (see the contact note).

## Constraints

Changing `ContactForm` changes `/contact-us` too. FAQ body copy lives in the hook and the `faq` locale, not in the page index.

## Touch also

- [contact.md](contact.md)
