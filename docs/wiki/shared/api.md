# HTTP client and API modules

- Client: `src/utils/axios.ts` (default export `axiosInstance`)
- Modules: `src/api/account.ts`, `events.ts`, `inventory.ts`, `reservation.ts`, `schools.ts`, `settings.ts`, `shopper.ts`, `shopping.ts`, `transactions.ts`, `email.ts`, `contacts.ts`, `push.ts`
- Query cache: `QueryKey` and `useGetData` / `useMutateData` / `useInvalidateQueries` in `src/hooks/useQueryHook.ts`
- Path inventory: [aws-endpoints.md](../aws-endpoints.md)

## What it does

One axios client. Base URL is `VITE_AWS_API`. Every request sends `x-api-key` from `VITE_AWS_API_KEY`. A request interceptor attaches `Authorization: Bearer` only when the stored Cognito access token is a three-part JWT. If a stored value is present but is not a JWT, the interceptor asks the session refresher for a new access token and sends that JWT when refresh succeeds. A missing stored token is treated as signed out, so the request goes out with no `Authorization` header. Timeout is 45 seconds.

No HTTP response (offline, DNS, timeout) becomes `{ message, isConnectionError: true }`, shows `notifyError`, and is not retried by React Query (`src/App.tsx`). Other failures reject with the response body. `getApiErrorMessage` reads `error`, then `message`, then a fallback.

`useGetData` defaults to no refetch on focus or mount. Callers override that per screen. `useMutateData` calls `api(id, data)` when `id` is set, otherwise `api(data)`, then invalidates the given `QueryKey`s.

## Modules

| Module | Used for |
| --- | --- |
| `account.ts` | Admin accounts and the signed-in password change |
| `shopper.ts` | Teachers (shoppers), lookup by code, their reservations |
| `events.ts` | Events, event reservation list, spot updates, past-event download |
| `reservation.ts` | Public `createReservation` |
| `inventory.ts` | Item list and CRUD, item report, cart download |
| `transactions.ts` | Admin transactions |
| `transactionSubscription.ts` | AppSync `onTransactionChange` for the admin transaction list. `getCognitoIdToken` reads the ID token from the shared `CognitoAuth` session. See [admin-transaction-list.md](../pages/admin-transaction-list.md). |
| `shopping.ts` | `POST /shopping/checkout` |
| `schools.ts` | School names for public forms, and admin school CRUD |
| `settings.ts` | `getSetting` / `saveSetting` by type string |
| `email.ts` | `POST /email/contact` and `POST /email/feedback` |
| `contacts.ts` | `GET /contact/list`, `GET /contact/unread-count`, `GET /contact/:id`, `POST /contact/:id/reply`, `DELETE /contact/:id` |
| `push.ts` | `GET /push/public-key`, `GET /push/subscription`, `POST /push/subscription`, `PATCH /push/subscription`, `DELETE /push/subscription` |

## Constraints

`HOST_API` (`VITE_HOST_API_KEY` in `src/config.ts`) is unused by this client. Confirm a path in the module above before trusting [aws-endpoints.md](../aws-endpoints.md); that file is a move inventory, and its older rows still name JWT.

Screen notes name the function and `QueryKey` each page actually calls.

## Touch also

- [auth.md](auth.md)
