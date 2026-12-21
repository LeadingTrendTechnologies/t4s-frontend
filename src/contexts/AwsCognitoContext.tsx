import { createContext, ReactNode, useCallback, useEffect, useReducer, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
// utils
import { getStoredAccessToken, getTokenExpiration, isValidToken, setSession } from '../utils/jwt';
import { setSessionRefresher } from '../utils/axios';
import {
  clearWebsiteSignedIn,
  getCognitoAuth,
  hasCachedCognitoUser,
  isWebsiteSessionExpired,
  markWebsiteSignedIn,
  migrateStandaloneCognitoSession,
  persistPwaStorage,
  readCachedCognitoSession,
} from '../utils/cognitoAuth';
import { unsubscribeThisDevice } from '../utils/pushNotifications';
import { isStandaloneDisplay } from '../utils/pwaDisplay';
// routes
import { PATH_AUTH } from '../routes/paths';
// @types
import { ActionMap, AuthState, AuthUser, AWSCognitoContextType } from '../@types/auth';

// ----------------------------------------------------------------------

const initialState: AuthState = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
};

enum Types {
  auth = 'AUTHENTICATE',
  logout = 'LOGOUT',
}

type AwsAuthPayload = {
  [Types.auth]: {
    isAuthenticated: boolean;
    user: AuthUser;
  };
  [Types.logout]: undefined;
};

type AwsActions = ActionMap<AwsAuthPayload>[keyof ActionMap<AwsAuthPayload>];

const reducer = (state: AuthState, action: AwsActions) => {
  if (action.type === 'AUTHENTICATE') {
    const { isAuthenticated, user } = action.payload;
    return {
      ...state,
      isAuthenticated,
      isInitialized: true,
      user,
    };
  }
  if (action.type === 'LOGOUT') {
    return {
      ...state,
      isAuthenticated: false,
      isInitialized: true,
      user: null,
    };
  }
  return state;
};

const AuthContext = createContext<AWSCognitoContextType | null>(null);

const SESSION_TIMEOUT_MS = 15000;
const REFRESH_LEEWAY_MS = 60 * 1000;
const MAX_TIMEOUT_MS = 2147000000;

const withTimeout = <T,>(promise: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Session request timed out')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      }
    );
  });

const readGroups = (payload: Record<string, unknown> | undefined) => {
  const groups = payload?.['cognito:groups'];
  return Array.isArray(groups) ? groups.filter((group): group is string => typeof group === 'string') : [];
};

const decodeTokenPayload = (token: string | null) => {
  if (!token) {
    return {};
  }

  try {
    return jwtDecode<Record<string, unknown>>(token);
  } catch {
    return {};
  }
};

const userFromCachedTokens = (
  accessToken: string | null,
  idToken: string | null,
  attributes?: Record<string, unknown>
) => {
  const accessPayload = decodeTokenPayload(accessToken);
  const idPayload = decodeTokenPayload(idToken);
  return {
    name: attributes?.name ?? idPayload.name,
    given_name: attributes?.given_name ?? idPayload.given_name,
    family_name: attributes?.family_name ?? idPayload.family_name,
    email: attributes?.email ?? idPayload.email,
    ...attributes,
    groups: readGroups(accessPayload),
  };
};

const keepPwaSession = () => isStandaloneDisplay() && hasCachedCognitoUser();

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: ReactNode;
};

function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const attemptRef = useRef(0);
  const refreshTimerRef = useRef<number | null>(null);
  const logoutRef = useRef<() => void | Promise<void>>(() => undefined);
  const refreshAccessTokenRef = useRef<() => Promise<string | null>>(async () => null);

  const clearRefreshTimer = () => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  };

  const logout = () => {
    attemptRef.current += 1;
    clearRefreshTimer();
    const finishLogout = async () => {
      if (hasCachedCognitoUser()) {
        try {
          const auth = await getCognitoAuth();
          await auth.signOut();
        } catch {
          // Local session still has to clear if Cognito sign-out fails.
        }
      }
      setSession(null);
      clearWebsiteSignedIn();
      dispatch({ type: Types.logout });
    };

    const pushCleanup = Promise.race([
      unsubscribeThisDevice(),
      new Promise((resolve) => {
        window.setTimeout(resolve, 3000);
      }),
    ]);

    return pushCleanup.then(finishLogout, finishLogout);
  };
  logoutRef.current = logout;

  const scheduleRefresh = useCallback((token: string, allowImmediate = true) => {
    clearRefreshTimer();
    const expiresAt = getTokenExpiration(token);
    if (!expiresAt) {
      return;
    }

    const delay = expiresAt * 1000 - Date.now() - REFRESH_LEEWAY_MS;
    if (delay <= 0) {
      if (!allowImmediate) {
        return;
      }
      refreshAccessTokenRef.current().then((next) => {
        if (next && next !== token) {
          scheduleRefresh(next, false);
        }
      });
      return;
    }

    refreshTimerRef.current = window.setTimeout(() => {
      refreshAccessTokenRef.current().then((next) => {
        if (next) {
          scheduleRefresh(next, false);
        }
      });
    }, Math.min(delay, MAX_TIMEOUT_MS));
  }, []);

  const restoreCachedPwaSession = useCallback(() => {
    if (!keepPwaSession()) {
      return false;
    }

    const cached = readCachedCognitoSession();
    if (!cached?.refreshToken && !cached?.accessToken) {
      return false;
    }

    if (cached.accessToken) {
      setSession(cached.accessToken);
      scheduleRefresh(cached.accessToken);
    }

    dispatch({
      type: Types.auth,
      payload: {
        isAuthenticated: true,
        user: userFromCachedTokens(cached.accessToken, cached.idToken),
      },
    });
    persistPwaStorage();
    return true;
  }, [scheduleRefresh]);

  const refreshAccessToken = useCallback(() => {
    if (!hasCachedCognitoUser()) {
      return Promise.resolve(null);
    }

    const attempt = attemptRef.current;
    return withTimeout(
      getCognitoAuth().then(async (auth) => {
        const session = await auth.fetchAuthSession({ forceRefresh: true });
        if (attempt !== attemptRef.current) {
          return null;
        }
        const token = session.tokens?.accessToken.toString();
        if (!token) {
          return null;
        }
        setSession(token);
        return token;
      }),
      SESSION_TIMEOUT_MS
    ).catch(() => null);
  }, []);
  refreshAccessTokenRef.current = refreshAccessToken;

  const handleRefreshFailure = useCallback(() => {
    if (keepPwaSession()) {
      return;
    }
    logoutRef.current();
  }, []);

  const getSession = useCallback(() => {
    const attempt = ++attemptRef.current;

    const readSession = getCognitoAuth().then(async (auth) => {
      if (attempt !== attemptRef.current) {
        return { user: null, session: null, headers: {} };
      }

      const session = await auth.fetchAuthSession();
      const accessToken = session.tokens?.accessToken;
      if (!accessToken) {
        setSession(null);
        dispatch({ type: Types.logout });
        return { user: null, session: null, headers: {} };
      }

      const token = accessToken.toString();
      let attributes: Record<string, unknown> | undefined;
      try {
        attributes = await auth.fetchUserAttributes();
      } catch (error) {
        if (!isStandaloneDisplay()) {
          throw error;
        }
      }

      if (attempt !== attemptRef.current) {
        return { user: null, session: null, headers: {} };
      }

      const cached = readCachedCognitoSession();
      setSession(token);
      dispatch({
        type: Types.auth,
        payload: {
          isAuthenticated: true,
          user: userFromCachedTokens(
            token,
            cached?.idToken ?? session.tokens?.idToken?.toString() ?? null,
            attributes
          ),
        },
      });
      scheduleRefresh(token);
      persistPwaStorage();

      if (isStandaloneDisplay() && !attributes) {
        void auth
          .fetchUserAttributes()
          .then((nextAttributes) => {
            if (attempt !== attemptRef.current) {
              return;
            }
            dispatch({
              type: Types.auth,
              payload: {
                isAuthenticated: true,
                user: userFromCachedTokens(token, cached?.idToken ?? null, nextAttributes),
              },
            });
          })
          .catch(() => undefined);
      }

      return {
        user: await auth.getCurrentUser().catch(() => null),
        session,
        headers: { Authorization: `Bearer ${token}` },
      };
    });

    return withTimeout(readSession, SESSION_TIMEOUT_MS).catch((error) => {
      if (attempt === attemptRef.current) {
        if (!restoreCachedPwaSession()) {
          logoutRef.current();
        }
      }
      throw error;
    });
  }, [restoreCachedPwaSession, scheduleRefresh]);

  const initial = useCallback(async () => {
    migrateStandaloneCognitoSession();

    if (isWebsiteSessionExpired()) {
      await logoutRef.current();
      return;
    }

    if (!hasCachedCognitoUser()) {
      dispatch({ type: Types.logout });
      return;
    }

    try {
      await getSession();
    } catch {
      // Website restore still signs out. The installed PWA keeps a cached session.
    }
  }, [getSession]);

  useEffect(() => {
    initial();
  }, [initial]);

  useEffect(() => {
    setSessionRefresher(async () => {
      const token = await refreshAccessTokenRef.current();
      if (!token) {
        handleRefreshFailure();
        return null;
      }
      scheduleRefresh(token, false);
      return token;
    });

    const onVisible = () => {
      if (document.visibilityState !== 'visible') {
        return;
      }
      const token = getStoredAccessToken();
      const needsRefresh = !token || !isValidToken(token);
      const expiresAt = token ? getTokenExpiration(token) : null;
      const expiringSoon = !!expiresAt && expiresAt * 1000 - Date.now() <= REFRESH_LEEWAY_MS;

      if (!needsRefresh && !expiringSoon) {
        return;
      }

      refreshAccessTokenRef.current().then((next) => {
        if (next) {
          scheduleRefresh(next, false);
          return;
        }
        // Cognito may already have dropped the cached user before this returns.
        if (token || hasCachedCognitoUser()) {
          handleRefreshFailure();
        }
      });
    };

    document.addEventListener('visibilitychange', onVisible);
    return () => {
      attemptRef.current += 1;
      setSessionRefresher(null);
      document.removeEventListener('visibilitychange', onVisible);
      clearRefreshTimer();
    };
  }, [handleRefreshFailure, scheduleRefresh]);

  // We make sure to handle the user update here, but return the resolve value in order for our components to be
  // able to chain additional `.then()` logic. Additionally, we `.catch` the error and "enhance it" by providing
  // a message that our React components can use.
  const login = useCallback(
    (email: string, password: string) =>
      getCognitoAuth().then(async (auth) => {
        const result = await auth.signIn({ username: email, password });
        if (!result.isSignedIn) {
          if (result.nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
            throw new Error('A new password is required before you can sign in.');
          }
          throw new Error('Additional sign-in steps are required before you can sign in.');
        }
        try {
          await getSession();
        } catch (error) {
          if (!isStandaloneDisplay() || !readCachedCognitoSession()) {
            throw error;
          }
        }
        markWebsiteSignedIn();
        persistPwaStorage();
        return result;
      }),
    [getSession]
  );

  const register = (email: string, password: string, firstName: string, lastName: string) =>
    getCognitoAuth().then(async (auth) => {
      await auth.signUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
            name: `${firstName} ${lastName}`,
          },
        },
      });
      window.location.href = PATH_AUTH.login;
    });

  return (
    <AuthContext.Provider
      value={{
        ...state,
        method: 'cognito',
        user: {
          displayName: state?.user?.name || 'Minimals',
          role: 'admin',
          ...state.user,
        },
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };
