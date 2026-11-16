import { act, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Transaction } from 'src/@types/transactions';
import { TransactionChange } from 'src/api/applyTransactionChange';
import { QueryKey } from 'src/hooks/useQueryHook';
import { vi } from 'vitest';
import { useTransactionSubscription } from './useTransactionSubscription';

const env = vi.hoisted(() => ({
  url: 'https://abc.appsync-api.us-east-1.amazonaws.com/graphql',
  authenticated: true,
}));

const subscription = vi.hoisted(() => {
  const close = vi.fn();
  return {
    close,
    subscribeToTransactions: vi.fn(() => ({ close })),
  };
});

vi.mock('src/config', () => ({
  get APPSYNC_GRAPHQL_URL() {
    return env.url;
  },
}));

vi.mock('src/hooks/useAuth', () => ({
  default: () => ({ isAuthenticated: env.authenticated }),
}));

vi.mock('src/api/transactionSubscription', () => ({
  subscribeToTransactions: subscription.subscribeToTransactions,
  getCognitoIdToken: vi.fn(),
}));

const row = (id: string): Transaction => ({
  _id: id,
  fullName: id,
  email: `${id}@school.test`,
  grade: '3',
  school: 'Lincoln',
  totalCount: 1,
  shopperId: 'shopper-1',
  createdAt: '2026-11-12T14:00:00.000Z',
});

const Probe = () => {
  useTransactionSubscription();
  return null;
};

describe('useTransactionSubscription', () => {
  let client: QueryClient;

  beforeEach(() => {
    client = new QueryClient();
    env.url = 'https://abc.appsync-api.us-east-1.amazonaws.com/graphql';
    env.authenticated = true;
    subscription.close.mockClear();
    subscription.subscribeToTransactions.mockClear();
  });

  const renderProbe = () =>
    render(
      <QueryClientProvider client={client}>
        <Probe />
      </QueryClientProvider>
    );

  const onChange = () =>
    subscription.subscribeToTransactions.mock.calls[0][0].onChange as (
      change: TransactionChange
    ) => void;

  it('useTransactionSubscription_created_writesTheCache', () => {
    renderProbe();
    const created = row('a');

    act(() => {
      onChange()({ type: 'CREATED', transactionId: 'a', transaction: created });
    });

    expect(client.getQueryData([QueryKey.getTransactions])).toEqual([created]);
  });

  it('useTransactionSubscription_unmount_closesTheSocket', () => {
    const { unmount } = renderProbe();
    unmount();
    expect(subscription.close).toHaveBeenCalledTimes(1);
  });

  it('useTransactionSubscription_missingUrl_doesNotSubscribe', () => {
    env.url = '';
    renderProbe();
    expect(subscription.subscribeToTransactions).not.toHaveBeenCalled();
  });

  it('useTransactionSubscription_signedOut_doesNotSubscribe', () => {
    env.authenticated = false;
    renderProbe();
    expect(subscription.subscribeToTransactions).not.toHaveBeenCalled();
  });
});
