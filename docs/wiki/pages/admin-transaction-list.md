# Transaction list

- Route: `/admin/transaction/list` (`/admin/transaction` redirects here)
- Entry: `src/pages/admin/transactionList/index.tsx`
- Layout / guard: `DashboardLayout`, `AuthGuard`, `AdminAccessGuard`. This is the only admin area directors can open.

## What it does

Lists transactions. "New Transaction" goes to `/admin/transaction/new`. Refresh calls `refetchTransactions`. The query refetches on window focus, unlike the app default.

While this page is open, `useTransactionSubscription` listens for creates, updates, and deletes and writes them into the `get-transactions` cache. Leaving the page or signing out closes the socket. Refresh remains the manual fallback. If `VITE_AWS_APPSYNC_GRAPHQL_URL` is unset, the page keeps the REST list and does not open a socket.

Search in `TransactionTable` stays applied when a live row arrives. Search is hidden when the transaction list has no rows. The empty card keeps the same top padding the search bar uses, so the table does not sit against the card edge.

## Files

- `components/TransactionTable.tsx` — row opens `/admin/transaction/:id`. Delete calls `deleteTransaction`. Search uses `filterTransactions`.
- `filterTransactions.ts` — the search filter.
- `src/hooks/useTransactionSubscription.ts` — cache updates while this page is mounted.
- `src/api/transactionSubscription.ts` — AppSync realtime client. Auth is the Cognito ID token from `CognitoAuth.fetchAuthSession`.
- `src/api/applyTransactionChange.ts` — inserts, replaces, or removes a list row.

## Data

- `useGetData(QueryKey.getTransactions, getTransactions, { refetchOnWindowFocus: true })`
- `getTransactions` in `src/api/transactions.ts` (items omitted unless `includeItems` is set; this page does not set it)
- Subscription `onTransactionChange` when `VITE_AWS_APPSYNC_GRAPHQL_URL` is set (`APPSYNC_GRAPHQL_URL` in `src/config.ts`)

The existing API publishes after it saves a transaction (`POST /transaction`, `PUT /transaction/:id`, `DELETE /transaction/:id`, and `POST /shopping/checkout`). This app does not call the mutation. AppSync auth is the same Cognito user pool as `VITE_AWS_COGNITO_USER_POOL_ID`. Any signed-in user in that pool may subscribe. `publishTransactionChange` is `@aws_iam` only. The subscription uses the ID token (`token_use: id`), not the access token sent to API Gateway. The header value is the raw JWT.

The payload matches a list row: `_id`, `fullName`, `email`, `grade`, `school`, `totalCount`, `shopperId`, `createdAt`, and optional `classLoad`. `items` stay omitted. An update publishes the full list row after the save. A delete publishes `transactionId` and no transaction.

```graphql
enum TransactionChangeType { CREATED UPDATED DELETED }

type Transaction {
  _id: ID!
  fullName: String!
  email: String!
  grade: String!
  school: String!
  classLoad: Int
  totalCount: Int!
  shopperId: ID!
  createdAt: String!
}

type TransactionChange {
  type: TransactionChangeType!
  transactionId: ID!
  transaction: Transaction
}

input TransactionInput {
  _id: ID!
  fullName: String!
  email: String!
  grade: String!
  school: String!
  classLoad: Int
  totalCount: Int!
  shopperId: ID!
  createdAt: String!
}

input TransactionChangeInput {
  type: TransactionChangeType!
  transactionId: ID!
  transaction: TransactionInput
}

type Mutation {
  publishTransactionChange(input: TransactionChangeInput!): TransactionChange @aws_iam
}

type Subscription {
  onTransactionChange: TransactionChange
    @aws_subscribe(mutations: ["publishTransactionChange"])
    @aws_cognito_user_pools
}
```

`CREATED` and `UPDATED` include `transaction`. `DELETED` includes `transactionId` only.

## Constraints

Directors have no other nav items. A change that assumes dashboard access will not run for them. The subscription runs on this page, so directors receive the same live rows.

## Touch also

- [admin-modify-transaction.md](admin-modify-transaction.md)
- [../shared/permissions.md](../shared/permissions.md)
