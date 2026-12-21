# Auth

- Source: `src/contexts/AwsCognitoContext.tsx`, `src/hooks/useAuth.ts`, `src/index.tsx`
- Pool config: `COGNITO_API` in `src/config.ts` (`VITE_AWS_COGNITO_USER_POOL_ID`, `VITE_AWS_COGNITO_CLIENT_ID`)

## What it does

`src/index.tsx` mounts `AuthProvider` from `AwsCognitoContext`. `useAuth` reads that context and throws if it is missing. `method` is `'cognito'`.

`src/utils/cognitoAuth.ts` lazy-loads one shared `CognitoAuth` instance for the user pool in `COGNITO_API`. The website keeps Cognito tokens in the default `localStorage` keys. The installed PWA uses `createNamespacedStorage(..., 'pwa')` so a browser session and an installed-app session do not overwrite each other. On the first standalone launch, an existing website Cognito session is copied into the PWA store. `login(username, password)` calls `signIn`, then loads the session. If `signIn` returns `CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED`, login rejects with a message that a new password is required. Website restore still calls `fetchAuthSession` and `fetchUserAttributes`, and a website session ends after 30 days from `signedInAt` in `localStorage`. Existing website sessions without `signedInAt` keep working until Cognito expires their current refresh token. Installed-PWA restore can mark the user signed in from cached access and ID tokens when the network is slow or offline, then refresh attributes in the background. In the PWA, a timeout, offline restore, or network refresh failure does not sign the user out. The PWA session ends when the user taps Logout or Cognito rejects the refresh token. `logout` unsubscribes this device from Web Push when a service worker registration exists, waiting up to 3 seconds, then awaits Cognito `signOut` and clears the active session. `setSession` in `src/utils/jwt.ts` stores an access token only when it is a three-part JWT. A refresher registered through `setSessionRefresher` in `src/utils/axios.ts` retries one 401 by calling `fetchAuthSession({ forceRefresh: true })`. Existing website Cognito `localStorage` sessions keep working because v10 uses the same storage keys.

## Constraints

This is the live auth provider. `src/contexts/JWTContext.tsx` and `src/utils/jwt.ts` are not mounted from `src/index.tsx`.

`AuthGuard` loads the login screen on demand when a signed-out visitor opens `/admin`. See [routing.md](routing.md).

Group checks for admin screens are not in this file. See [permissions.md](permissions.md).

## Touch also

- [api.md](api.md)
- [pages/login.md](../pages/login.md)
- [routing.md](routing.md)
- [pwa.md](pwa.md)
