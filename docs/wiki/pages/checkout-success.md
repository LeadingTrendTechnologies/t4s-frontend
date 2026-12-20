# Checkout success

- Route: `/checkout-success`
- Entry: `src/pages/public/checkoutSuccess/index.tsx`
- Layout / guard: `MainLayout`. In the installed PWA, `PwaStandaloneGuard` allows this page only when signed in and not a director. The header Admin control returns to `/admin`.

## What it does

Receipt after shop checkout. On mount it reads `storageKeys.checkoutInfo`. When present, it parses that JSON, calls `clearShoppingData()`, and shows the item count, `CheckoutCartItems`, and `Feedback`. When absent, it tells the visitor to notify a worker and links back to `/shop`. In the installed PWA, the receipt also offers Back to Admin and Shop again, and the empty state offers Back to Admin next to Shop Now.

`/shop` deletes `checkoutInfo` on its own mount, so leaving this page and opening the shop clears the receipt.

## Files

- `components/CheckoutCartItems.tsx` — line items from the stored body.
- `components/Feedback.tsx` — rating dialog. Posts with `sendFeedbackEmail` (`src/api/email.ts`). `id` is `checkoutInfo.shopper.shopperId`.

## Data

- `localStorage` key `storageKeys.checkoutInfo`, written by `CartDisplay` before navigation.
- `ShoppingContext.clearShoppingData`.
- `POST /email/feedback`.

## Constraints

This screen does not refetch the checkout. If the stored JSON shape changes, change `CheckoutBody` in `src/api/shopping.ts` and `CartDisplay` together.

## Touch also

- [shopping.md](shopping.md)
