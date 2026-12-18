import { act, render, screen, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { vi } from 'vitest';
import { AuthContext, AuthProvider } from './AwsCognitoContext';

const cognito = vi.hoisted(() => ({
  fetchAuthSession: vi.fn(),
  fetchUserAttributes: vi.fn(),
  getCurrentUser: vi.fn(),
  signOut: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock('amazon-cognito-identity-js', () => ({
  CognitoAuth: class {
    fetchAuthSession(...args: unknown[]) {
      return cognito.fetchAuthSession(...args);
    }

    fetchUserAttributes(...args: unknown[]) {
      return cognito.fetchUserAttributes(...args);
    }

    getCurrentUser(...args: unknown[]) {
      return cognito.getCurrentUser(...args);
    }

    signOut(...args: unknown[]) {
      return cognito.signOut(...args);
    }

    signIn(...args: unknown[]) {
      return cognito.signIn(...args);
    }

    signUp(...args: unknown[]) {
      return cognito.signUp(...args);
    }
  },
}));

const accessToken = (exp: number) => {
  const payload = btoa(JSON.stringify({ exp }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `header.${payload}.signature`;
};

function Status() {
  const auth = useContext(AuthContext);
  return <div data-testid="status">{`${auth?.isInitialized}:${auth?.isAuthenticated}`}</div>;
}

const cachedUserKey = 'CognitoIdentityServiceProvider.test.LastAuthUser';

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.setItem(cachedUserKey, 'ada');
    cognito.fetchAuthSession.mockReset();
    cognito.fetchUserAttributes.mockReset();
    cognito.getCurrentUser.mockReset();
    cognito.signOut.mockReset();
    cognito.signIn.mockReset();
    cognito.signUp.mockReset();
    cognito.signOut.mockResolvedValue(undefined);
    cognito.getCurrentUser.mockResolvedValue({ username: 'ada', userId: '1' });
  });

  afterEach(() => {
    localStorage.removeItem(cachedUserKey);
    vi.useRealTimers();
  });

  it('AuthProvider_sessionRestores_marksAuthenticated', async () => {
    const token = accessToken(Math.floor(Date.now() / 1000) + 60 * 60);
    cognito.fetchAuthSession.mockResolvedValue({
      tokens: {
        accessToken: {
          toString: () => token,
          payload: { 'cognito:groups': ['admin'] },
        },
      },
    });
    cognito.fetchUserAttributes.mockResolvedValue({ name: 'Ada' });

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('true:true'));
  });

  it('AuthProvider_sessionRestoreHangs_signsOutInsteadOfStayingOnLoader', async () => {
    vi.useFakeTimers();
    cognito.fetchAuthSession.mockImplementation(() => new Promise(() => undefined));

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    expect(screen.getByTestId('status')).toHaveTextContent('false:false');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15000);
    });

    expect(screen.getByTestId('status')).toHaveTextContent('true:false');
    expect(cognito.signOut).toHaveBeenCalled();
  });
});
