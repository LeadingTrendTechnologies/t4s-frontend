import { act, render, screen, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import { vi } from 'vitest';
import storageKeys from 'src/constants/storageKeys';
import { WEBSITE_SESSION_MAX_AGE_MS } from 'src/utils/cognitoAuth';
import { AuthContext, AuthProvider } from './AwsCognitoContext';

const cognito = vi.hoisted(() => ({
  fetchAuthSession: vi.fn(),
  fetchUserAttributes: vi.fn(),
  getCurrentUser: vi.fn(),
  signOut: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
}));

const display = vi.hoisted(() => ({
  standalone: false,
}));

vi.mock('src/utils/pwaDisplay', () => ({
  isStandaloneDisplay: () => display.standalone,
}));

vi.mock('amazon-cognito-identity-js', () => ({
  createNamespacedStorage: (storage: unknown) => storage,
  localStorageAdapter: {},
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

const encodeJwt = (payload: Record<string, unknown>) => {
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `header.${body}.signature`;
};

const accessToken = (exp: number, groups: string[] = ['admin']) =>
  encodeJwt({ exp, 'cognito:groups': groups });

function Status() {
  const auth = useContext(AuthContext);
  return (
    <div>
      <div data-testid="status">{`${auth?.isInitialized}:${auth?.isAuthenticated}`}</div>
      <button type="button" onClick={() => auth?.logout()}>
        Logout
      </button>
    </div>
  );
}

const websiteUserKey = 'CognitoIdentityServiceProvider.test.LastAuthUser';
const pwaUserKey = `pwa.${websiteUserKey}`;

const cacheWebsiteSession = (token: string) => {
  localStorage.setItem(websiteUserKey, 'ada');
  localStorage.setItem('CognitoIdentityServiceProvider.test.ada.accessToken', token);
  localStorage.setItem(
    'CognitoIdentityServiceProvider.test.ada.idToken',
    encodeJwt({ name: 'Ada', email: 'ada@example.com' })
  );
  localStorage.setItem('CognitoIdentityServiceProvider.test.ada.refreshToken', 'refresh');
};

const cachePwaSession = (token: string) => {
  localStorage.setItem(pwaUserKey, 'ada');
  localStorage.setItem('pwa.CognitoIdentityServiceProvider.test.ada.accessToken', token);
  localStorage.setItem(
    'pwa.CognitoIdentityServiceProvider.test.ada.idToken',
    encodeJwt({ name: 'Ada', email: 'ada@example.com' })
  );
  localStorage.setItem('pwa.CognitoIdentityServiceProvider.test.ada.refreshToken', 'refresh');
};

describe('AuthProvider', () => {
  beforeEach(() => {
    display.standalone = false;
    localStorage.clear();
    cacheWebsiteSession(accessToken(Math.floor(Date.now() / 1000) + 60 * 60));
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

  it('AuthProvider_pwaSessionRestoreHangs_keepsCachedSession', async () => {
    display.standalone = true;
    localStorage.clear();
    cachePwaSession(accessToken(Math.floor(Date.now() / 1000) + 60 * 60));
    vi.useFakeTimers();
    cognito.fetchAuthSession.mockImplementation(() => new Promise(() => undefined));

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15000);
    });

    expect(screen.getByTestId('status')).toHaveTextContent('true:true');
    expect(cognito.signOut).not.toHaveBeenCalled();
  });

  it('AuthProvider_websiteSessionOlderThanLimit_signsOut', async () => {
    localStorage.setItem(
      storageKeys.signedInAt,
      String(Date.now() - WEBSITE_SESSION_MAX_AGE_MS - 1)
    );
    cognito.fetchAuthSession.mockResolvedValue({
      tokens: {
        accessToken: {
          toString: () => accessToken(Math.floor(Date.now() / 1000) + 60 * 60),
          payload: { 'cognito:groups': ['admin'] },
        },
      },
    });

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('true:false'));
    expect(cognito.signOut).toHaveBeenCalled();
  });

  it('AuthProvider_pwaSessionOlderThanWebsiteLimit_staysSignedIn', async () => {
    display.standalone = true;
    localStorage.clear();
    const token = accessToken(Math.floor(Date.now() / 1000) + 60 * 60);
    cachePwaSession(token);
    localStorage.setItem(
      storageKeys.signedInAt,
      String(Date.now() - WEBSITE_SESSION_MAX_AGE_MS - 1)
    );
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
    expect(cognito.signOut).not.toHaveBeenCalled();
  });

  it('AuthProvider_logout_clearsActiveStore', async () => {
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
    localStorage.setItem(storageKeys.signedInAt, String(Date.now()));
    localStorage.setItem(storageKeys.accessToken, token);

    render(
      <AuthProvider>
        <Status />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('true:true'));

    await act(async () => {
      screen.getByRole('button', { name: 'Logout' }).click();
    });

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('true:false'));
    expect(cognito.signOut).toHaveBeenCalled();
    expect(localStorage.getItem(storageKeys.accessToken)).toBeNull();
    expect(localStorage.getItem(storageKeys.signedInAt)).toBeNull();
  });
});
