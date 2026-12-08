# Terms of service

- Route: `/terms-of-service`
- Entry: `src/pages/legal/TermsOfService.tsx`
- Layout / guard: `MainLayout`

## What it does

Static terms for the free teacher supply program. Live values are the address from `useAddress` and `email` from `src/utils/getBaseInfo.ts`. The page links to the refund policy, privacy policy, cookie policy, and data deletion request.

## Files

- `src/pages/legal/LegalPage.tsx` — shared padding shell and in-app links, also used by the other legal pages.

## Data

None.

## Constraints

There is no locale file for this page. Edits are inline JSX. The "Last updated" line is hard-coded (December 8, 2026). The shared shell centers the copy in a 760px column.

## Touch also

- [privacy-policy.md](privacy-policy.md)
- [refund-policy.md](refund-policy.md)
- [cookie-policy.md](cookie-policy.md)
- [data-deletion.md](data-deletion.md)
