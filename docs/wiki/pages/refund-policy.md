# Refund policy

- Route: `/refund-policy`
- Entry: `src/pages/legal/RefundPolicy.tsx`
- Layout / guard: `MainLayout`

## What it does

Static policy. Supplies are provided at no charge and are not sold, so there is nothing to refund. Unused supplies can be returned in person. The address comes from `useAddress`. Questions go to `email` from `src/utils/getBaseInfo.ts`.

## Files

- `src/pages/legal/LegalPage.tsx` — shared page shell.

## Data

None.

## Constraints

There is no locale file for this page. Edits are inline JSX. The "Last updated" line is hard-coded (December 8, 2026). The shared shell centers the copy in a 760px column.

## Touch also

- [terms-of-service.md](terms-of-service.md)
- [contact.md](contact.md)
