# Auth

- Source: `src/contexts/AwsCognitoContext.tsx`, `src/hooks/useAuth.ts`, `src/index.tsx`
- Pool config: `COGNITO_API` in `src/config.ts` (`VITE_AWS_COGNITO_USER_POOL_ID`, `VITE_AWS_COGNITO_CLIENT_ID`)

## What it does

`src/index.tsx` mounts `AuthProvider` from `AwsCognitoContext`. `useAuth` reads that context and throws if it is missing. `method` is `'cognito'`.

`login(username, password)` calls Cognito `authenticateUser`, then loads the session. `newPasswordRequired` rejects with a message that a new password is required. `logout` clears the session. A refresher registered through `setSessionRefresher` in `src/utils/axios.ts` retries one 401.

## Constraints

This is the live auth provider. `src/contexts/JWTContext.tsx` and `src/utils/jwt.ts` are not mounted from `src/index.tsx`.

`AuthGuard` loads the login screen on demand when a signed-out visitor opens `/admin`. See [routing.md](routing.md).

Group checks for admin screens are not in this file. See [permissions.md](permissions.md).

## Touch also

- [api.md](api.md)
- [pages/login.md](../pages/login.md)
- [routing.md](routing.md)
