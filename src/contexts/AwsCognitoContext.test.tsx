import { act, render, screen, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { vi } from 'vitest';
import { AuthContext, AuthProvider } from './AwsCognitoContext';

const cognito = vi.hoisted(() => {
  const user = {
    getSession: vi.fn(),
    signOut: vi.fn(),
    getUserAttributes: vi.fn(),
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
  CognitoUser: class {},
  AuthenticationDetails: class {},
  CognitoUserAttribute: class {},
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
    cognito.user.getSession.mockReset();
    cognito.user.signOut.mockReset();
    cognito.user.getUserAttributes.mockReset();
    cognito.user.refreshSession.mockReset();
    cognito.getCurrentUser.mockReset();
    cognito.getCurrentUser.mockImplementation(() => cognito.user);
  });

  afterEach(() => {
    localStorage.removeItem(cachedUserKey);
    vi.useRealTimers();
  });

  it('AuthProvider_sessionRestores_marksAuthenticated', async () => {
    const token = accessToken(Math.floor(Date.now() / 1000) + 60 * 60);
    cognito.user.getSession.mockImplementation((callback) => {
      callback(null, {
        getAccessToken: () => ({
          getJwtToken: () => token,
          payload: { 'cognito:groups': ['admin'] },
        }),
      });
    });
    cognito.user.getUserAttributes.mockImplementation((callback) => {
      callback(null, [{ Name: 'name', Value: 'Ada' }]);
    });

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('true:true'));
  });

  it('AuthProvider_sessionRestoreHangs_signsOutInsteadOfStayingOnLoader', async () => {
    vi.useFakeTimers();
    cognito.user.getSession.mockImplementation(() => undefined);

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
    expect(cognito.user.signOut).toHaveBeenCalled();
  });
});
