# Auth

- Source: `src/contexts/AwsCognitoContext.tsx`, `src/hooks/useAuth.ts`, `src/index.tsx`
- Pool config: `COGNITO_API` in `src/config.ts` (`VITE_AWS_COGNITO_USER_POOL_ID`, `VITE_AWS_COGNITO_CLIENT_ID`)

## What it does

`src/index.tsx` mounts `AuthProvider` from `AwsCognitoContext`. `useAuth` reads that context and throws if it is missing. `method` is `'cognito'`.

`src/utils/cognitoAuth.ts` lazy-loads one shared `CognitoAuth` instance for the user pool in `COGNITO_API`. `login(username, password)` calls `signIn`, then loads the session. If `signIn` returns `CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED`, login rejects with a message that a new password is required. Session restore calls `fetchAuthSession` and `fetchUserAttributes`. `logout` unsubscribes this device from Web Push when it can, then calls `signOut` and clears the session. A refresher registered through `setSessionRefresher` in `src/utils/axios.ts` retries one 401 by calling `fetchAuthSession({ forceRefresh: true })`. Existing Cognito `localStorage` sessions keep working because v10 uses the same storage keys.

## Constraints

This is the live auth provider. `src/contexts/JWTContext.tsx` and `src/utils/jwt.ts` are not mounted from `src/index.tsx`.

`AuthGuard` loads the login screen on demand when a signed-out visitor opens `/admin`. See [routing.md](routing.md).

Group checks for admin screens are not in this file. See [permissions.md](permissions.md).

## Touch also

- [api.md](api.md)
- [pages/login.md](../pages/login.md)
- [routing.md](routing.md)
