# Endpoints to move to AWS

Live auth is Cognito. `src/index.tsx` mounts `AuthProvider` from `src/contexts/AwsCognitoContext.tsx`. `src/contexts/JWTContext.tsx` and `src/utils/jwt.ts` are not the login path.

The live client is the single `axiosInstance` in `src/utils/axios.ts`. Base URL is `VITE_AWS_API`. Every request sends `x-api-key: VITE_AWS_API_KEY`. After login the Cognito access token is also sent as `Authorization: Bearer`. `VITE_HOST_API_KEY` is still in `src/config.ts` and is not used by this client. Screen behavior is in [shared/api.md](shared/api.md).

Paths below are an inventory from the move. Confirm a path in `src/api` before changing a caller. “Caller” is the screen that invoked the function when the row was written.

## Already on AWS

| Method | Path | Function | Callers |
| --- | --- | --- | --- |
| GET | `/item/list` | `getInventory` in `src/api/inventory.ts` | Public inventory (`onlyInStock=true`). Admin edit-item dialog (`showAdminFields=true`). |

Optional query params: `onlyInStock`, `location`, `showAdminFields`. `getInventory` sends them with `URLSearchParams`.

## Still on the old host

These calls use the same AWS `axiosInstance` as the rest of the app. This heading is the original move list, not a second client.

48 HTTP calls. 45 are used by a screen. 3 are defined and unused.

### Auth

Live login is Cognito (`login` on `AwsCognitoContext`). `/login` does not call the routes in this table.

| Method | Path | Function | Body | Response | Caller |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/login` | `login` | `{ username, password }` | `{ access_token }` | Not used. Admin login calls Cognito. |
| POST | `/api/account/register` | `register` | `{ email, password, firstName, lastName }` | `{ accessToken, user }` | Not used. No screen calls it. |

`GET /api/account/my-account` is commented out inside `initialize` and is not a live call.

### Users

`src/api/user.ts`, plus two screens that call axios directly.

`User` fields the API reads and writes: `firstName`, `lastName`, `grade`, `classLoad`, `school`, `email`. Stored users also have `_id`, `userId`, `createdAt`, `updatedAt`.

| Method | Path | Function | Body | Caller |
| --- | --- | --- | --- | --- |
| GET | `/user/:userId` | `getUser` | — | None. Shopping uses the same path inline (below). |
| GET | `/user/:code` | inline in `src/pages/public/shopping/components/InputReservationNumber.tsx` | — | Shopping: reservation code joined into the user id. Response is the shopper (`firstName` is shown). |
| GET | `/user/account/:code` | inline in `src/pages/public/reserveSpot/components/steps/FirstStep.tsx` | — | Reserve a spot. Response includes `hasUpdatedAccount` plus the shopper. |
| GET | `/user/:userId/transactions` | `getUserWithPastTransactions` | — | Admin modify user. Returns `{ user, transactions }`. |
| GET | `/user/all` | `getUsers` | — | Admin user list. Admin modify transaction. |
| POST | `/user` | `createUser` | `User` fields above | Admin create user |
| PUT | `/user/:userId` | `updateUser` | same | Admin edit user |
| DELETE | `/user/:userId` | `deleteUser` | — | Admin user list and edit user |

### Inventory

`src/api/inventory.ts`. List-for-display is already on AWS (`getInventory`). These writes, lookups, and downloads are not.

Create and update body:

```json
{
  "description": "string",
  "limit": 0,
  "locations": { "<locationKey>": 0 },
  "name": "string",
  "retail": 0,
  "minimum": 0
}
```

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| GET | `/item/list` | `getUserInventory` | None. Public inventory calls `getInventory` instead. Imported and unused in `src/pages/public/inventory/index.tsx`. |
| GET | `/item/admin/list` | `getAdminInventory` | Admin inventory |
| GET | `/item/:id` | `getItem` | Admin modify item |
| POST | `/item` | `createItem` | Admin create item |
| PUT | `/item/:id` | `updateItem` | Admin edit item |
| DELETE | `/item/:id` | `deleteItem` | Admin inventory table and edit item |
| GET | `/generate/report?startDate=&endDate=` | `generateItemReport` | Admin dashboard download. Response is a file (`blob`). |
| GET | `/generate/cart` | `downloadCart` | Admin inventory table. Response is a file (`blob`). |

### Events

`src/api/calendar.ts`.

Event body on create and update (the `_id` is stripped; update puts it in the path): `description`, `end`, `name`, `spotId`, `start`.

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| GET | `/events` | `getEvents` | Admin calendar, transaction list, reservation list, dashboard reservation download. Public reservation list. |
| GET | `/events/:id` | `getEvent` | Admin modify event. Public reserve-a-spot. |
| GET | `/events/past` | `pastEvents` | Admin dashboard transaction download |
| POST | `/events` | `createEvent` | Admin create event |
| PUT | `/events/:id` | `updateEvent` | Admin edit event |
| DELETE | `/events/:id` | `deleteEvent` | Admin modify event |
| GET | `/generate/event-transactions?id=` or `?date=` | `downloadPastEvent` | Admin dashboard. Sends `id` when the past event has one, otherwise `date`. Response is JSON (`name`, `start`, `shoppers`); the dashboard builds the PDF in the browser. |

### Reservations and spots

`src/api/reservation.ts`.

Create body (`ReservationBody`): shopper fields (`userId`, `firstName`, `lastName`, `grade`, `classLoad`, `school`, `email`) plus `eventId`, `spotId`, `timeSlot`.

Update body: `timeSlot`, `date`, `spotId`, `oldTimeSlot`, `eventId`. `reservationId` is the path param.

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| GET | `/spot/:id` | `getSpots` | Public reserve-a-spot. Public reservation info. |
| POST | `/reservation` | `createReservation` | Public reserve-a-spot |
| GET | `/reservation/user/:userId` | `getUserReservations` | Public reservation info |
| GET | `/reservation/list/:eventId` | `getReservations` | Admin reservation list |
| PUT | `/reservation/:reservationId` | `updateReservation` | Public reservation info |
| DELETE | `/reservation/:reservationId` | `deleteReservation` | Admin reservation list. Public reservation info. |

The admin dashboard reservation download does not call a generate endpoint. It loads `GET /event/:eventId/reservation/list` through `getEventReservationList` in `src/api/events.ts` and builds `Reservation.pdf` in the browser.

### Transactions

`src/api/transactions.ts`.

Create body: `name`, `email`, `grade`, `school`, `classLoad`, `userId`, `items` (`BinItem[]`: item fields plus `takeAmount` and `bin`).

Update body: `{ oldTransaction, newTransaction }`.

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| GET | `/transaction/:eventId/list` | `getTransactions` | Admin transaction list |
| GET | `/transaction/:transactionId` | `getTransaction` | Admin modify transaction |
| POST | `/transaction` | `createTransaction` | Admin transaction details |
| PUT | `/transaction/:id` | `updateTransaction` | Admin transaction details |
| DELETE | `/transaction/:transactionId` | `deleteTransaction` | Admin transaction list and transaction details |

Live updates for the admin transaction list are not a REST call. When `VITE_AWS_APPSYNC_GRAPHQL_URL` is set, the list subscribes to AppSync `onTransactionChange`. The API that writes the transaction publishes `publishTransactionChange` with IAM after the save. Contract: [admin-transaction-list.md](pages/admin-transaction-list.md).

### Shopping

`src/api/shopping.ts`, plus feedback posted from the checkout-success page.

Checkout body: `{ user, items }`. `user` is `userId`, `firstName`, `lastName`, `grade`, `classLoad`, `school`, `email`. `items` is `BinItem[]`.

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| POST | `/shopping/checkout` | `checkout` | Public cart |
| GET | `/shopping/bin/:bin` | `getItemsInCart` | Public bin scanner |
| POST | `/shopping/feedback` | inline in `src/pages/public/checkoutSuccess/components/Feedback.tsx` | Checkout success. Body: `{ user?: { email, name, school, id }, feedback: { rating, response } }`. `user` is omitted when the visitor stays anonymous. |

### Schools

| Method | Path | Function | Caller |
| --- | --- | --- | --- |
| GET | `/school/list/names` | `getSchools` in `src/api/schools.ts` | FAQs, contact form, shopper form, reserve-a-spot forms, admin create/edit user |

### Settings

| Method | Path | Function | Body | Caller |
| --- | --- | --- | --- | --- |
| GET | `/settings/email/text` | `getEmailText` | — | Admin settings |
| PUT | `/settings/email/text` | `saveEmailText` | `{ emailText }` | Admin settings |

### Contact

| Method | Path | Function | Body | Caller |
| --- | --- | --- | --- | --- |
| POST | `/contact` | inline in `src/pages/public/contact/components/ContactForm.tsx` | `{ name, email, school, phone, message }` | Public contact form |

## Suggested move order

Public reads are the smallest cut, then public writes, then admin, then files.

1. Schools, spots, events list/detail, reservation lookup. No auth header today beyond whatever the old host required.
2. Shopping checkout, bin lookup, feedback, contact, create reservation, reservation update/delete, `GET /user/:code` and `GET /user/account/:code`.
3. Admin CRUD: users, items, events, transactions, reservations, email text.
4. File downloads: item report, cart, event transactions, reservation list. Confirm API Gateway binary handling before switching these.
