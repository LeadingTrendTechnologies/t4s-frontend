# Data deletion request

- Route: `/data-deletion`
- Entry: `src/pages/legal/DataDeletion.tsx`
- Layout / guard: `MainLayout`

## What it does

Explains how to ask for personal information to be deleted, then shows a form for name, email, and what to delete. Staff also receive the program contact email as a fallback.

## Files

- `src/pages/legal/DataDeletionForm.tsx` — the form.
- `src/pages/legal/LegalPage.tsx` — shared page shell.
- `src/locales/en/dataDeletion.json` — form labels, validation, and success message.

## Data

`sendContactEmail` in `src/api/email.ts` (`POST /email/contact`). The body uses the contact shape: `school` is `Other`, `phone` is empty, and `message` is prefixed with `Data deletion request`.

## Constraints

Page explanation is inline JSX. The "Last updated" line is hard-coded (December 8, 2026). The shared shell centers the copy in a 760px column. There is no dedicated deletion API. A successful submit emails staff. It does not delete records by itself.

## Touch also

- [contact.md](contact.md)
- [privacy-policy.md](privacy-policy.md)
