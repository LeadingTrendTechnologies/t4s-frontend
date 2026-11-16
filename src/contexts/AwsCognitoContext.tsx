import { createContext, ReactNode, useCallback, useEffect, useReducer, useRef } from 'react';
import type { CognitoUser, CognitoUserPool, CognitoUserSession } from 'amazon-cognito-identity-js';
// utils
import { getTokenExpiration, isValidToken, setSession } from '../utils/jwt';
import { setSessionRefresher } from '../utils/axios';
import storageKeys from '../constants/storageKeys';
// routes
import { PATH_AUTH } from '../routes/paths';
// @types
import { ActionMap, AuthState, AuthUser, AWSCognitoContextType } from '../@types/auth';
//
import { COGNITO_API } from '../config';

// ----------------------------------------------------------------------

// CAUTION: User Cognito is slily difference from firebase, so be sure to read the doc carefully.

type CognitoModule = typeof import('amazon-cognito-identity-js');

let cognitoModulePromise: Promise<CognitoModule> | null = null;
let userPool: CognitoUserPool | null = null;
let userPoolPromise: Promise<CognitoUserPool> | null = null;

const hasCachedCognitoUser = () => {
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('CognitoIdentityServiceProvider.') && key.endsWith('.LastAuthUser')) {
      return true;
    }
  }
  return false;
};

const loadCognito = () => {
  if (!cognitoModulePromise) {
    cognitoModulePromise = import('amazon-cognito-identity-js');
  }
  return cognitoModulePromise;
};

const getUserPool = () => {
  if (userPool) {
    return Promise.resolve(userPool);
  }
  if (!userPoolPromise) {
    userPoolPromise = loadCognito().then(({ CognitoUserPool: Pool }) => {
      userPool = new Pool({
        UserPoolId: COGNITO_API.userPoolId || '',
        ClientId: COGNITO_API.clientId || '',
      });
      return userPool;
    });
  }
  return userPoolPromise;
};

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

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: ReactNode;
};

function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const attemptRef = useRef(0);
  const refreshTimerRef = useRef<number | null>(null);
  const logoutRef = useRef<() => void>(() => undefined);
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
    const signOut = () => {
      try {
        userPool?.getCurrentUser()?.signOut();
      } catch {
        // The stored app session is cleared below either way.
      }
    };
    if (userPool) {
      signOut();
    } else if (hasCachedCognitoUser()) {
      void getUserPool().then(signOut);
    }
    setSession(null);
    dispatch({ type: Types.logout });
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

  const refreshAccessToken = useCallback(() => {
    if (!userPool && !hasCachedCognitoUser()) {
      return Promise.resolve(null);
    }

    const attempt = attemptRef.current;
    return withTimeout(
      getUserPool().then(
        (pool) =>
          new Promise<string | null>((resolve) => {
            const user = pool.getCurrentUser();
            if (!user) {
              resolve(null);
              return;
            }

            user.getSession((err: Error | null, session: CognitoUserSession | null) => {
              if (attempt !== attemptRef.current || err || !session) {
                resolve(null);
                return;
              }

              user.refreshSession(session.getRefreshToken(), (refreshErr, nextSession) => {
                if (attempt !== attemptRef.current || refreshErr || !nextSession) {
                  resolve(null);
                  return;
                }
                const token = nextSession.getAccessToken().getJwtToken();
                setSession(token);
                resolve(token);
              });
            });
          })
      ),
      SESSION_TIMEOUT_MS
    ).catch(() => null);
  }, []);
  refreshAccessTokenRef.current = refreshAccessToken;

  const getUserAttributes = useCallback(
    (currentUser: CognitoUser): Record<string, any> =>
      new Promise((resolve, reject) => {
        currentUser.getUserAttributes((err, attributes) => {
          if (err) {
            reject(err);
          } else {
            const results: Record<string, any> = {};

            attributes?.forEach((attribute) => {
              results[attribute.Name] = attribute.Value;
            });
            resolve(results);
          }
        });
      }),
    []
  );

  const getSession = useCallback(() => {
    const attempt = ++attemptRef.current;

    const readSession = new Promise((resolve, reject) => {
      void getUserPool().then(
        (pool) => {
          if (attempt !== attemptRef.current) {
            resolve({ user: null, session: null, headers: {} });
            return;
          }

          const user = pool.getCurrentUser();
          if (!user) {
            setSession(null);
            dispatch({ type: Types.logout });
            resolve({ user: null, session: null, headers: {} });
            return;
          }

          user.getSession(async (err: Error | null, session: CognitoUserSession | null) => {
            if (attempt !== attemptRef.current) {
              resolve({ user: null, session: null, headers: {} });
              return;
            }
            if (err || !session) {
              reject(err ?? new Error('No session'));
              return;
            }
            try {
              const attributes = await getUserAttributes(user);
              if (attempt !== attemptRef.current) {
                resolve({ user: null, session: null, headers: {} });
                return;
              }
              const accessToken = session.getAccessToken();
              const token = accessToken.getJwtToken();
              const groups: string[] = accessToken.payload['cognito:groups'] ?? [];
              setSession(token);
              dispatch({
                type: Types.auth,
                payload: { isAuthenticated: true, user: { ...attributes, groups } },
              });
              scheduleRefresh(token);
              resolve({
                user,
                session,
                headers: { Authorization: `Bearer ${token}` },
              });
            } catch (error) {
              reject(error);
            }
          });
        },
        (error) => reject(error)
      );
    });

    return withTimeout(readSession, SESSION_TIMEOUT_MS).catch((error) => {
      if (attempt === attemptRef.current) {
        logoutRef.current();
      }
      throw error;
    });
  }, [getUserAttributes, scheduleRefresh]);

  const initial = useCallback(async () => {
    if (!hasCachedCognitoUser()) {
      dispatch({ type: Types.logout });
      return;
    }

    try {
      await getSession();
    } catch {
      // getSession already clears a stuck Cognito user and finishes initialization.
    }
  }, [getSession]);

  useEffect(() => {
    initial();
  }, [initial]);

  useEffect(() => {
    setSessionRefresher(async () => {
      const token = await refreshAccessTokenRef.current();
      if (!token) {
        logoutRef.current();
        return null;
      }
      scheduleRefresh(token, false);
      return token;
    });

    const onVisible = () => {
      if (document.visibilityState !== 'visible') {
        return;
      }
      const token = localStorage.getItem(storageKeys.accessToken);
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
          logoutRef.current();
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
  }, [scheduleRefresh]);

  // We make sure to handle the user update here, but return the resolve value in order for our components to be
  // able to chain additional `.then()` logic. Additionally, we `.catch` the error and "enhance it" by providing
  // a message that our React components can use.
  const login = useCallback(
    (email: string, password: string) =>
      new Promise((resolve, reject) => {
        void loadCognito().then(async ({ CognitoUser: User, AuthenticationDetails: Details }) => {
          const pool = await getUserPool();
          const user = new User({
            Username: email,
            Pool: pool,
          });

          const authDetails = new Details({
            Username: email,
            Password: password,
          });

          user.authenticateUser(authDetails, {
            onSuccess: async (data) => {
              try {
                await getSession();
                resolve(data);
              } catch (error) {
                reject(error);
              }
            },
            onFailure: (err) => {
              reject(err);
            },
            newPasswordRequired: () => {
              reject(new Error('A new password is required before you can sign in.'));
            },
          });
        }, reject);
      }),
    [getSession]
  );

  const register = (email: string, password: string, firstName: string, lastName: string) =>
    new Promise((resolve, reject) => {
      void loadCognito().then(async ({ CognitoUserAttribute: Attribute }) => {
        const pool = await getUserPool();
        pool.signUp(
          email,
          password,
          [
            new Attribute({ Name: 'email', Value: email }),
            new Attribute({ Name: 'name', Value: `${firstName} ${lastName}` }),
          ],
          [],
          async (err) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(undefined);
            window.location.href = PATH_AUTH.login;
          }
        );
      }, reject);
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
