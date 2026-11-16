import { vi } from 'vitest';
import storageKeys from 'src/constants/storageKeys';
import {
  buildRealtimeSocketUrl,
  getCognitoIdToken,
  IdToken,
  RealtimeSocket,
  subscribeToTransactions,
  SubscriptionAuthError,
} from './transactionSubscription';

const cognito = vi.hoisted(() => {
  const user = {
    getSession: vi.fn(),
    refreshSession: vi.fn(),
  };
  return {
    user,
    getCurrentUser: vi.fn(() => user),
  };
});

vi.mock('amazon-cognito-identity-js', () => ({
  CognitoUserPool: class {
    getCurrentUser() {
      return cognito.getCurrentUser();
    }
  },
}));

const GRAPHQL_URL = 'https://abc.appsync-api.us-east-1.amazonaws.com/graphql';

const sessionWith = (idJwt: string, expiresAt: number, accessJwt: string) => ({
  getIdToken: () => ({
    getJwtToken: () => idJwt,
    getExpiration: () => expiresAt,
  }),
  getAccessToken: () => ({
    getJwtToken: () => accessJwt,
  }),
  getRefreshToken: () => ({ getToken: () => 'refresh' }),
});

class FakeSocket implements RealtimeSocket {
  readyState = 0;

  sent: string[] = [];

  url: string;

  protocol: string;

  onopen: (() => void) | null = null;

  onmessage: ((event: { data: unknown }) => void) | null = null;

  onerror: (() => void) | null = null;

  onclose: (() => void) | null = null;

  constructor(url: string, protocol: string) {
    this.url = url;
    this.protocol = protocol;
  }

  send(data: string) {
    this.sent.push(data);
  }

  close() {
    this.readyState = 3;
    this.onclose?.();
  }

  serverOpen() {
    this.readyState = 1;
    this.onopen?.();
  }

  serverMessage(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }

  serverClose() {
    this.readyState = 3;
    this.onclose?.();
  }
}

const transaction = {
  _id: 'a',
  fullName: 'Ada',
  email: 'ada@school.test',
  grade: '3',
  school: 'Lincoln',
  totalCount: 2,
  shopperId: 'shopper-1',
  createdAt: '2026-11-12T14:00:00.000Z',
};

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
};

describe('buildRealtimeSocketUrl', () => {
  it('buildRealtimeSocketUrl_cognitoToken_usesTheRealtimeHostAndRawJwt', () => {
    const url = new URL(buildRealtimeSocketUrl(GRAPHQL_URL, 'id-token'));

    expect(url.protocol).toBe('wss:');
    expect(url.host).toBe('abc.appsync-realtime-api.us-east-1.amazonaws.com');
    expect(url.pathname).toBe('/graphql');
    expect(JSON.parse(atob(url.searchParams.get('header') || ''))).toEqual({
      host: 'abc.appsync-api.us-east-1.amazonaws.com',
      Authorization: 'id-token',
    });
  });
});

describe('getCognitoIdToken', () => {
  beforeEach(() => {
    cognito.user.getSession.mockReset();
    cognito.user.refreshSession.mockReset();
    cognito.getCurrentUser.mockReset();
    cognito.getCurrentUser.mockImplementation(() => cognito.user);
  });

  it('getCognitoIdToken_validSession_returnsTheIdToken', async () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;
    cognito.user.getSession.mockImplementation((callback) => {
      callback(null, sessionWith('id-token', expiresAt, 'access-token'));
    });

    await expect(getCognitoIdToken()).resolves.toEqual({ token: 'id-token', expiresAt });
    expect(cognito.user.refreshSession).not.toHaveBeenCalled();
  });

  it('getCognitoIdToken_expiringSession_refreshesAndStoresTheAccessToken', async () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 30;
    const refreshedAt = Math.floor(Date.now() / 1000) + 60 * 60;
    cognito.user.getSession.mockImplementation((callback) => {
      callback(null, sessionWith('old-id', expiresAt, 'old-access'));
    });
    cognito.user.refreshSession.mockImplementation((_token, callback) => {
      callback(null, sessionWith('new-id', refreshedAt, 'new-access'));
    });

    await expect(getCognitoIdToken()).resolves.toEqual({ token: 'new-id', expiresAt: refreshedAt });
    expect(localStorage.getItem(storageKeys.accessToken)).toBe('new-access');
  });

  it('getCognitoIdToken_signedOut_rejects', async () => {
    cognito.getCurrentUser.mockReturnValue(null);

    await expect(getCognitoIdToken()).rejects.toBeInstanceOf(SubscriptionAuthError);
  });
});

describe('subscribeToTransactions', () => {
  const subscriptions: Array<{ close: () => void }> = [];

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-12T15:00:00.000Z'));
  });

  afterEach(() => {
    subscriptions.splice(0).forEach((subscription) => subscription.close());
    vi.useRealTimers();
  });

  const connect = ({
    expiresAt = Math.floor(Date.now() / 1000) + 60 * 60,
    getIdToken,
  }: {
    expiresAt?: number;
    getIdToken?: () => Promise<IdToken>;
  } = {}) => {
    const sockets: FakeSocket[] = [];
    const onChange = vi.fn();
    const token = getIdToken ?? (async () => ({ token: 'id-token', expiresAt }));
    const subscription = subscribeToTransactions({
      graphqlUrl: GRAPHQL_URL,
      getIdToken: token,
      onChange,
      createSocket: (url, protocol) => {
        const socket = new FakeSocket(url, protocol);
        sockets.push(socket);
        return socket;
      },
    });
    subscriptions.push(subscription);
    return { sockets, onChange, subscription };
  };

  const openSubscription = async (options?: Parameters<typeof connect>[0]) => {
    const result = connect(options);
    await flush();
    return result;
  };

  it('subscribeToTransactions_ack_startsWithTheIdToken', async () => {
    const { sockets } = await openSubscription();
    const socket = sockets[0];

    expect(socket.protocol).toBe('graphql-ws');
    socket.serverOpen();
    expect(JSON.parse(socket.sent[0])).toEqual({ type: 'connection_init' });

    socket.serverMessage({ type: 'connection_ack', payload: { connectionTimeoutMs: 300000 } });
    const start = JSON.parse(socket.sent[1]);
    expect(start.type).toBe('start');
    expect(start.payload.extensions.authorization).toEqual({
      host: 'abc.appsync-api.us-east-1.amazonaws.com',
      Authorization: 'id-token',
    });
    expect(JSON.parse(start.payload.data).query).toContain('onTransactionChange');
  });

  it('subscribeToTransactions_data_reportsTheChange', async () => {
    const { sockets, onChange } = await openSubscription();
    const socket = sockets[0];
    socket.serverOpen();
    socket.serverMessage({ type: 'connection_ack', payload: { connectionTimeoutMs: 300000 } });
    socket.serverMessage({
      type: 'data',
      payload: {
        data: {
          onTransactionChange: {
            type: 'CREATED',
            transactionId: 'a',
            transaction,
          },
        },
      },
    });

    expect(onChange).toHaveBeenCalledWith({
      type: 'CREATED',
      transactionId: 'a',
      transaction,
    });
  });

  it('subscribeToTransactions_unauthorized_stops', async () => {
    const { sockets } = await openSubscription();
    sockets[0].serverOpen();
    sockets[0].serverMessage({
      type: 'connection_error',
      payload: { errors: [{ errorType: 'Unauthorized' }] },
    });

    await vi.advanceTimersByTimeAsync(60_000);
    expect(sockets).toHaveLength(1);
  });

  it('subscribeToTransactions_authRejected_doesNotOpenASocket', async () => {
    const { sockets } = await openSubscription({
      getIdToken: async () => {
        throw Object.assign(new Error('nope'), { code: 'NotAuthorizedException' });
      },
    });

    expect(sockets).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(sockets).toHaveLength(0);
  });

  it('subscribeToTransactions_close_sendsStop', async () => {
    const { sockets, subscription } = await openSubscription();
    const socket = sockets[0];
    socket.serverOpen();
    socket.serverMessage({ type: 'connection_ack', payload: { connectionTimeoutMs: 300000 } });
    const start = JSON.parse(socket.sent[1]);

    subscription.close();

    expect(JSON.parse(socket.sent[2])).toEqual({ id: start.id, type: 'stop' });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(sockets).toHaveLength(1);
  });

  it('subscribeToTransactions_socketClosed_reconnectsWithBackoff', async () => {
    const { sockets } = await openSubscription();
    sockets[0].serverOpen();
    sockets[0].serverMessage({ type: 'connection_ack', payload: { connectionTimeoutMs: 300000 } });
    sockets[0].serverClose();

    await vi.advanceTimersByTimeAsync(999);
    expect(sockets).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await flush();
    expect(sockets).toHaveLength(2);
  });

  it('subscribeToTransactions_tokenNearExpiry_reconnectsForAFreshToken', async () => {
    const { sockets } = await openSubscription({
      expiresAt: Math.floor(Date.now() / 1000) + 70,
    });
    sockets[0].serverOpen();
    sockets[0].serverMessage({ type: 'connection_ack', payload: { connectionTimeoutMs: 300000 } });

    await vi.advanceTimersByTimeAsync(9_999);
    expect(sockets).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await flush();
    expect(sockets).toHaveLength(2);
    expect(JSON.parse(sockets[0].sent.at(-1) || '')).toMatchObject({ type: 'stop' });
  });
});
