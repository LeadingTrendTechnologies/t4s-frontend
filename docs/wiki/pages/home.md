# Home

- Route: `/`
- Entry: `src/pages/public/home/index.tsx`
- Layout / guard: `MainLayout`. Footer is hidden on this path.

## What it does

Marketing home. A fixed full-viewport background (`/images/background.webp`, wide variant from 900px), cartoon children, the translated org name and mission (`common` namespace), and the Kiwanis logo. `Banner` sits above the hero with the street address from `useAddress`.

## Files

- `components/Banner.tsx` — address line and maps link (`home` namespace).

## Data

None. Copy is i18n. Address comes from `src/hooks/useAddress.ts`.

## Constraints

The background is `position: fixed` and `100vh`, so layout changes here affect the first screen only. The hero image uses `fetchpriority="high"`.

## Touch also

- [contact.md](contact.md) (same address hook)
- [../shared/routing.md](../shared/routing.md)
