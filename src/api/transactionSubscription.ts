import {
  CognitoUser,
  CognitoUserPool,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';
import { COGNITO_API } from 'src/config';
import { setSession } from 'src/utils/jwt';
import { readTransactionChange, TransactionChange } from './applyTransactionChange';

const TOKEN_LEEWAY_MS = 60 * 1000;
const INITIAL_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30 * 1000;
const ACK_TIMEOUT_MS = 10 * 1000;
const DEFAULT_IDLE_MS = 5 * 60 * 1000;
const SOCKET_OPEN = 1;

const ON_TRANSACTION_CHANGE = `subscription OnTransactionChange {
  onTransactionChange {
    type
    transactionId
    transaction {
      _id
      fullName
      email
      grade
      school
      classLoad
      totalCount
      shopperId
      createdAt
    }
  }
}`;

const AUTH_ERROR_CODES = new Set([
  'NotAuthorizedException',
  'InvalidParameterException',
  'PasswordResetRequiredException',
  'UserNotFoundException',
]);

export interface IdToken {
  token: string;
  expiresAt: number;
}

export interface RealtimeSocket {
  readyState: number;
  send: (data: string) => void;
  close: () => void;
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: (() => void) | null;
  onclose: (() => void) | null;
}

export interface SubscribeToTransactionsOptions {
  graphqlUrl: string;
  getIdToken: () => Promise<IdToken>;
  onChange: (change: TransactionChange) => void;
  createSocket?: (url: string, protocol: string) => RealtimeSocket;
}

export class SubscriptionAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SubscriptionAuthError';
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object';

export const isUnauthorized = (value: unknown) => {
  const text = JSON.stringify(value ?? '').toLowerCase();
  return (
    text.includes('unauthorized') ||
    text.includes('notauthorized') ||
    text.includes('not authorized')
  );
};

const isCognitoAuthError = (error: unknown) => {
  if (!isRecord(error)) {
    return false;
  }
  const code = typeof error.code === 'string' ? error.code : '';
  const name = typeof error.name === 'string' ? error.name : '';
  return AUTH_ERROR_CODES.has(code) || AUTH_ERROR_CODES.has(name);
};

const isAuthFailure = (error: unknown) =>
  error instanceof SubscriptionAuthError || isCognitoAuthError(error) || isUnauthorized(error);

export const buildRealtimeSocketUrl = (graphqlUrl: string, authorization: string) => {
  const endpoint = new URL(graphqlUrl);
  const { host, pathname } = endpoint;
  const header = btoa(JSON.stringify({ host, Authorization: authorization }));
  const payload = btoa('{}');
  const realtimeHost = host.replace('appsync-api', 'appsync-realtime-api');
  return `wss://${realtimeHost}${pathname}?header=${encodeURIComponent(header)}&payload=${encodeURIComponent(payload)}`;
};

const readSession = (user: CognitoUser) =>
  new Promise<CognitoUserSession>((resolve, reject) => {
    user.getSession((error: Error | null, session: CognitoUserSession | null) => {
      if (error || !session) {
        reject(error ?? new Error('No session'));
        return;
      }
      resolve(session);
    });
  });

const refreshSession = (user: CognitoUser, session: CognitoUserSession) =>
  new Promise<CognitoUserSession>((resolve, reject) => {
    user.refreshSession(session.getRefreshToken(), (error, next) => {
      if (error || !next) {
        reject(error ?? new Error('Unable to refresh session'));
        return;
      }
      resolve(next);
    });
  });

const toIdToken = (session: CognitoUserSession): IdToken => {
  const idToken = session.getIdToken();
  return {
    token: idToken.getJwtToken(),
    expiresAt: idToken.getExpiration(),
  };
};

export const getCognitoIdToken = async (): Promise<IdToken> => {
  const pool = new CognitoUserPool({
    UserPoolId: COGNITO_API.userPoolId || '',
    ClientId: COGNITO_API.clientId || '',
  });
  const user = pool.getCurrentUser();
  if (!user) {
    throw new SubscriptionAuthError('No signed-in user');
  }

  const session = await readSession(user);
  const current = toIdToken(session);
  if (current.expiresAt * 1000 - Date.now() > TOKEN_LEEWAY_MS) {
    return current;
  }

  const next = await refreshSession(user, session);
  setSession(next.getAccessToken().getJwtToken());
  return toIdToken(next);
};

const readIdleLimit = (payload: unknown) => {
  if (!isRecord(payload) || typeof payload.connectionTimeoutMs !== 'number') {
    return DEFAULT_IDLE_MS;
  }
  return payload.connectionTimeoutMs > 0 ? payload.connectionTimeoutMs : DEFAULT_IDLE_MS;
};

const defaultSocket = (url: string, protocol: string): RealtimeSocket =>
  new WebSocket(url, protocol) as unknown as RealtimeSocket;

const nextSubscriptionId = () =>
  `txn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const subscribeToTransactions = ({
  graphqlUrl,
  getIdToken,
  onChange,
  createSocket = defaultSocket,
}: SubscribeToTransactionsOptions) => {
  let stopped = false;
  let generation = 0;
  let attempt = 0;
  let activeSocket: RealtimeSocket | null = null;
  let subscriptionId = '';
  let started = false;
  let idleLimitMs = DEFAULT_IDLE_MS;
  let retryTimer: number | null = null;
  let ackTimer: number | null = null;
  let idleTimer: number | null = null;
  let tokenTimer: number | null = null;

  const clearTimer = (timer: number | null) => {
    if (timer !== null) {
      window.clearTimeout(timer);
    }
    return null;
  };

  const clearConnectionTimers = () => {
    ackTimer = clearTimer(ackTimer);
    idleTimer = clearTimer(idleTimer);
    tokenTimer = clearTimer(tokenTimer);
  };

  const closeSocket = () => {
    const current = activeSocket;
    activeSocket = null;
    const shouldStop = started;
    const stopId = subscriptionId;
    started = false;
    if (!current) {
      return;
    }

    current.onopen = null;
    current.onmessage = null;
    current.onerror = null;
    current.onclose = null;
    if (shouldStop && current.readyState === SOCKET_OPEN) {
      try {
        current.send(JSON.stringify({ id: stopId, type: 'stop' }));
      } catch {
        // The socket can close between the readyState check and send.
      }
    }
    current.close();
  };

  const stopForAuth = () => {
    stopped = true;
    retryTimer = clearTimer(retryTimer);
    clearConnectionTimers();
    closeSocket();
  };

  const beginConnect = () => {
    if (stopped) {
      return;
    }
    generation += 1;
    const current = generation;
    retryTimer = clearTimer(retryTimer);
    closeSocket();
    clearConnectionTimers();
    void open(current);
  };

  const scheduleReconnect = () => {
    if (stopped) {
      return;
    }
    generation += 1;
    closeSocket();
    clearConnectionTimers();
    const delay = Math.min(MAX_BACKOFF_MS, INITIAL_BACKOFF_MS * 2 ** Math.min(attempt, 5));
    attempt += 1;
    retryTimer = clearTimer(retryTimer);
    retryTimer = window.setTimeout(beginConnect, delay);
  };

  const armIdle = (socket: RealtimeSocket) => {
    idleTimer = clearTimer(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (activeSocket !== socket || stopped) {
        return;
      }
      scheduleReconnect();
    }, idleLimitMs);
  };

  const handleMessage = (socket: RealtimeSocket, authorizationHost: string, token: string, event: { data: unknown }) => {
    if (activeSocket !== socket || stopped) {
      return;
    }

    let message: { type?: string; payload?: unknown };
    try {
      message = JSON.parse(String(event.data));
    } catch {
      return;
    }

    armIdle(socket);

    if (message.type === 'connection_error' || message.type === 'error') {
      if (isUnauthorized(message.payload)) {
        stopForAuth();
        return;
      }
      scheduleReconnect();
      return;
    }

    if (message.type === 'connection_ack') {
      ackTimer = clearTimer(ackTimer);
      idleLimitMs = readIdleLimit(message.payload);
      armIdle(socket);
      socket.send(
        JSON.stringify({
          id: subscriptionId,
          type: 'start',
          payload: {
            data: JSON.stringify({ query: ON_TRANSACTION_CHANGE, variables: {} }),
            extensions: {
              authorization: {
                host: authorizationHost,
                Authorization: token,
              },
            },
          },
        })
      );
      started = true;
      return;
    }

    if (message.type === 'start_ack') {
      attempt = 0;
      return;
    }

    if (message.type === 'ka') {
      return;
    }

    if (message.type === 'data') {
      if (isRecord(message.payload) && message.payload.errors) {
        if (isUnauthorized(message.payload)) {
          stopForAuth();
        }
        return;
      }
      const change = readTransactionChange(message.payload);
      if (change) {
        onChange(change);
      }
    }
  };

  async function open(current: number) {
    let idToken: IdToken;
    try {
      idToken = await getIdToken();
    } catch (error) {
      if (current !== generation || stopped) {
        return;
      }
      if (isAuthFailure(error)) {
        stopForAuth();
        return;
      }
      scheduleReconnect();
      return;
    }

    if (current !== generation || stopped) {
      return;
    }

    let url: string;
    try {
      url = buildRealtimeSocketUrl(graphqlUrl, idToken.token);
    } catch {
      stopped = true;
      return;
    }

    const { host } = new URL(graphqlUrl);
    const socket = createSocket(url, 'graphql-ws');
    activeSocket = socket;
    subscriptionId = nextSubscriptionId();
    started = false;

    const refreshIn = idToken.expiresAt * 1000 - Date.now() - TOKEN_LEEWAY_MS;
    if (refreshIn > 0) {
      tokenTimer = window.setTimeout(() => {
        if (activeSocket !== socket || stopped) {
          return;
        }
        beginConnect();
      }, refreshIn);
    }

    ackTimer = window.setTimeout(() => {
      if (activeSocket !== socket || stopped) {
        return;
      }
      scheduleReconnect();
    }, ACK_TIMEOUT_MS);

    socket.onopen = () => {
      if (activeSocket !== socket || stopped) {
        return;
      }
      socket.send(JSON.stringify({ type: 'connection_init' }));
    };

    socket.onmessage = (event) => {
      handleMessage(socket, host, idToken.token, event);
    };

    socket.onerror = () => {
      if (activeSocket !== socket || stopped) {
        return;
      }
      socket.close();
    };

    socket.onclose = () => {
      if (activeSocket !== socket || stopped) {
        return;
      }
      scheduleReconnect();
    };
  }

  beginConnect();

  return {
    close: () => {
      stopped = true;
      generation += 1;
      retryTimer = clearTimer(retryTimer);
      clearConnectionTimers();
      closeSocket();
    },
  };
};
