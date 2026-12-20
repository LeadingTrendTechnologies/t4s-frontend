# Shop

- Route: `/shop`
- Entry: `src/pages/public/shopping/index.tsx`
- Layout / guard: `MainLayout`. Footer is hidden. `ShoppingProvider` wraps the router in `src/App.tsx`. In the installed PWA, `PwaStandaloneGuard` allows this page only when signed in and not a director. Staff open it from the admin Shop nav item.

## What it does

Teacher checkout. On mount it deletes `storageKeys.checkoutInfo` so a finished trip does not linger.

No `shopper` on `ShoppingContext` renders `GetShoppersInfo` (reservation code, or a form to type teacher info). `GetShoppersInfo` prefetches the shopping bundle. A shopper lazy-loads `ShoppingContainer`, which starts the countdown and shows either the bin scanner or the cart.

## Files

- `components/GetShoppersInfo.tsx` — toggles code entry vs `ShopperInfoForm`.
- `components/InputReservationNumber.tsx` — four-character code, `getShopper`, then `setShopper` and opens the scanner.
- `components/ShoppingContainer.tsx` — scanner vs cart. Expired timer shows a persistent error snackbar (`CHECKOUT_TIME_MESSAGE`).
- `components/scanningBin/ScanBin.tsx` — QR or manual bin. `getInventory({ location, onlyInStock: true })`.
- `components/cart/CartDisplay.tsx` — checkout.
- `loadShoppingContainer.ts` — lazy import and prefetch.
- Context: `src/contexts/ShoppingContext.tsx`. Shopper, cart, and timer are persisted with `src/constants/storageKeys.ts`.

## Data

- `getShopper` (`src/api/shopper.ts`) for the code lookup.
- `getInventory` for a scanned location.
- `checkout` (`POST /shopping/checkout` in `src/api/shopping.ts`). On success, `CartDisplay` stores `checkoutInfo` and replaces the route with `/checkout-success`. In the installed PWA that receipt stays available after checkout.

## Constraints

The camera stays on for the whole shopping visit. The cart and the item list park the video at a real size instead of hiding it, so the scan loop keeps running. A location is read while the item list is closed, including from the cart. Opening the scanner again accepts a code that is still in frame. A scanned location is trimmed and uppercased the same way as a typed one.

The public mobile menu reads `timer`, `toggleScanner`, and `showScanner` from this context (`src/layouts/main/MenuMobile.tsx`). Clearing shopper state also changes that header. In standalone, `src/layouts/main/StandaloneShopControls.tsx` shows the same timer and Scan bin controls, plus Admin back to `/admin`.

While the public cookie consent bar is open, the fixed checkout button uses `bottom: var(--cookie-bar-height, 0px)` so it sits above the bar. When the bar is closed, the checkout bar pads `env(safe-area-inset-bottom)` so it clears the home indicator.

## Touch also

- [checkout-success.md](checkout-success.md)
- [public-inventory.md](public-inventory.md)
- [cookie-policy.md](cookie-policy.md)
- [../shared/routing.md](../shared/routing.md)
- [../shared/pwa.md](../shared/pwa.md)
