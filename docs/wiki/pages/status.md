# Status screens

- Routes: `/404`, `/500`, `/coming-soon`, `/maintenance`
- Entries: `src/pages/Page404.tsx`, `src/pages/Page500.tsx`, `src/pages/ComingSoon.tsx`, `src/pages/Maintenance.tsx`
- Layout / guard: `LogoOnlyLayout`. No auth.

## What it does

Static illustrations and a link home, except Coming Soon.

- `/404` is also the target for unknown paths.
- `/500` is a static error page. It is not rendered automatically on an API failure.
- `/maintenance` is a static notice.
- `/coming-soon` counts down to `07/07/2022 21:30`. The email field and Notify button do not submit.

## Constraints

`AdminAccessGuard` renders `src/pages/Page403.tsx` when the signed-in user has no Cognito group. That screen is not a route. Logout lives on the 403 page.

## Touch also

- [../shared/routing.md](../shared/routing.md)
- [../shared/permissions.md](../shared/permissions.md)
