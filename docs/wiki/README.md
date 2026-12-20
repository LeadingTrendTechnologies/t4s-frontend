# Wiki index

Start here. Open only the note for the files you are about to change. These rows are a map: route, entry file, and note. Behavior lives in the linked note.

Shared notes apply when the change is not owned by one screen.

## Shared

| Area | Source | Note |
| --- | --- | --- |
| Routing, layouts, guards | `src/routes/index.tsx`, `src/layouts`, `src/guards` | [shared/routing.md](shared/routing.md) |
| Auth | `src/contexts/AwsCognitoContext.tsx`, `src/hooks/useAuth.ts` | [shared/auth.md](shared/auth.md) |
| HTTP client and API modules | `src/utils/axios.ts`, `src/api` | [shared/api.md](shared/api.md) |
| Admin permissions and nav | `src/hooks/usePermissions.ts`, `src/hooks/accountPermissions.ts`, `src/layouts/dashboard/navbar/NavConfig.tsx` | [shared/permissions.md](shared/permissions.md) |
| PWA launch, install, updates, standalone layout | `vite.config.mts`, `public/manifest.json`, `src/layouts/dashboard/header/PwaInstallMenuItem.tsx` | [shared/pwa.md](shared/pwa.md) |
| Admin push notifications | `src/sw.ts`, `src/pages/admin/settings/components/PushNotifications.tsx`, `src/api/push.ts` | [pages/admin-settings.md](pages/admin-settings.md) |

## Public

Main layout, no login. `/login` adds `GuestGuard`.

| Route | Entry | Note |
| --- | --- | --- |
| `/` | `src/pages/public/home/index.tsx` | [pages/home.md](pages/home.md) |
| `/inventory` | `src/pages/public/inventory/index.tsx` | [pages/public-inventory.md](pages/public-inventory.md) |
| `/reservation` | `src/pages/public/reservation/index.tsx` | [pages/reservation.md](pages/reservation.md) |
| `/shop` | `src/pages/public/shopping/index.tsx` | [pages/shopping.md](pages/shopping.md) |
| `/reserve/:eventId` | `src/pages/public/reserveSpot/index.tsx` | [pages/reserve-spot.md](pages/reserve-spot.md) |
| `/shopper-reservations/:id` | `src/pages/public/reservationInfo/index.tsx` | [pages/reservation-info.md](pages/reservation-info.md) |
| `/checkout-success` | `src/pages/public/checkoutSuccess/index.tsx` | [pages/checkout-success.md](pages/checkout-success.md) |
| `/contact-us` | `src/pages/public/contact/index.tsx` | [pages/contact.md](pages/contact.md) |
| `/faqs` | `src/pages/public/faqs/index.tsx` | [pages/faqs.md](pages/faqs.md) |
| `/privacy-policy` | `src/pages/PrivacyPolicy.tsx` | [pages/privacy-policy.md](pages/privacy-policy.md) |
| `/terms-of-service` | `src/pages/legal/TermsOfService.tsx` | [pages/terms-of-service.md](pages/terms-of-service.md) |
| `/refund-policy` | `src/pages/legal/RefundPolicy.tsx` | [pages/refund-policy.md](pages/refund-policy.md) |
| `/cookie-policy` | `src/pages/legal/CookiePolicy.tsx` | [pages/cookie-policy.md](pages/cookie-policy.md) |
| `/data-deletion` | `src/pages/legal/DataDeletion.tsx` | [pages/data-deletion.md](pages/data-deletion.md) |
| `/login` | `src/pages/login/index.tsx` | [pages/login.md](pages/login.md) |
| `/404`, `/500`, `/coming-soon`, `/maintenance` | `src/pages/Page404.tsx`, `Page500.tsx`, `ComingSoon.tsx`, `Maintenance.tsx` | [pages/status.md](pages/status.md) |

## Admin

`/admin` is behind `AuthGuard` and `AdminAccessGuard`, inside `DashboardLayout`. `/admin` redirects to `PATH_AFTER_LOGIN` (`/admin/dashboard`). Create and edit that share one entry are one note.

| Route | Entry | Note |
| --- | --- | --- |
| `/admin/dashboard` | `src/pages/admin/dashboard/index.tsx` | [pages/admin-dashboard.md](pages/admin-dashboard.md) |
| `/admin/reports` | `src/pages/admin/reports/index.tsx` | [pages/admin-reports.md](pages/admin-reports.md) |
| `/admin/settings` | `src/pages/admin/settings/index.tsx` | [pages/admin-settings.md](pages/admin-settings.md) |
| `/admin/reservation` | `src/pages/admin/reservationList/index.tsx` | [pages/admin-reservation-list.md](pages/admin-reservation-list.md) |
| `/admin/shopper/list` | `src/pages/admin/shopperList/index.tsx` | [pages/admin-shopper-list.md](pages/admin-shopper-list.md) |
| `/admin/shopper/new`, `/admin/shopper/:userId/edit` | `src/pages/admin/modifyShopper/index.tsx` | [pages/admin-modify-shopper.md](pages/admin-modify-shopper.md) |
| `/admin/transaction/list` | `src/pages/admin/transactionList/index.tsx` | [pages/admin-transaction-list.md](pages/admin-transaction-list.md) |
| `/admin/transaction/new`, `/admin/transaction/:id` | `src/pages/admin/modifyTransaction/index.tsx` | [pages/admin-modify-transaction.md](pages/admin-modify-transaction.md) |
| `/admin/inventory/list` | `src/pages/admin/inventory/index.tsx` | [pages/admin-inventory.md](pages/admin-inventory.md) |
| `/admin/inventory/new`, `/admin/inventory/:id` | `src/pages/admin/modifyItem/index.tsx` | [pages/admin-modify-item.md](pages/admin-modify-item.md) |
| `/admin/calendar` | `src/pages/admin/calendar/index.tsx` | [pages/admin-calendar.md](pages/admin-calendar.md) |
| `/admin/calendar/event/new`, `/admin/calendar/event/:id` | `src/pages/admin/modifyEvent/index.tsx` | [pages/admin-modify-event.md](pages/admin-modify-event.md) |
| `/admin/user/list` | `src/pages/admin/userList/index.tsx` | [pages/admin-user-list.md](pages/admin-user-list.md) |
| `/admin/user/new`, `/admin/user/:username/edit` | `src/pages/admin/modifyUser/index.tsx` | [pages/admin-modify-user.md](pages/admin-modify-user.md) |
| `/admin/school/list` | `src/pages/admin/schoolList/index.tsx` | [pages/admin-school-list.md](pages/admin-school-list.md) |
| `/admin/school/new`, `/admin/school/:id/edit` | `src/pages/admin/modifySchool/index.tsx` | [pages/admin-modify-school.md](pages/admin-modify-school.md) |
| `/admin/contact/list` | `src/pages/admin/contactList/index.tsx` | [pages/admin-contact-list.md](pages/admin-contact-list.md) |
| `/admin/contact/:id` | `src/pages/admin/contactDetail/index.tsx` | [pages/admin-contact-detail.md](pages/admin-contact-detail.md) |
