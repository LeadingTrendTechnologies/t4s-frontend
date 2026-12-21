import { AxiosError, InternalAxiosRequestConfig } from 'axios';
import storageKeys from 'src/constants/storageKeys';
import { vi } from 'vitest';
import axiosInstance, { setSessionRefresher } from './axios';
import { setSession } from './jwt';

const jwt = 'header.payload.signature';
const refreshedJwt = 'header.payload.refreshed';

const unauthorized = (config: InternalAxiosRequestConfig, message = 'expired') => {
  const error = new AxiosError(message);
  error.config = config;
  error.response = {
    data: { message },
    status: 401,
    statusText: 'Unauthorized',
    headers: {},
    config,
  };
  return error;
};

describe('axios', () => {
  const originalAdapter = axiosInstance.defaults.adapter;

  afterEach(() => {
    axiosInstance.defaults.adapter = originalAdapter;
    setSessionRefresher(null);
    setSession(null);
    localStorage.clear();
  });

  it('axiosInstance_request_timesOutInsteadOfHanging', () => {
    expect(axiosInstance.defaults.timeout).toBe(45000);
  });

  it('axiosInstance_storedJwt_attachesBearerToken', async () => {
    let authorization: string | undefined;
    axiosInstance.defaults.adapter = async (config) => {
      authorization = config.headers?.Authorization?.toString();
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
    setSession(jwt);

    await axiosInstance.get('/item/list');

    expect(authorization).toBe(`Bearer ${jwt}`);
  });

  it('axiosInstance_missingStoredToken_doesNotRefreshSession', async () => {
    let authorization: string | undefined;
    const refresh = vi.fn(async () => refreshedJwt);
    axiosInstance.defaults.adapter = async (config) => {
      authorization = config.headers?.Authorization?.toString();
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
    setSession(null);
    setSessionRefresher(refresh);

    await axiosInstance.get('/item/list');

    expect(refresh).not.toHaveBeenCalled();
    expect(authorization).toBeUndefined();
  });

  it('axiosInstance_opaqueStoredToken_doesNotSendOpaqueBearer', async () => {
    let authorization: string | undefined;
    axiosInstance.defaults.adapter = async (config) => {
      authorization = config.headers?.Authorization?.toString();
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
    localStorage.setItem(storageKeys.accessToken, 'dummy');
    setSessionRefresher(async () => refreshedJwt);

    await axiosInstance.get('/item/list');

    expect(authorization).toBe(`Bearer ${refreshedJwt}`);
    expect(localStorage.getItem(storageKeys.accessToken)).toBe(refreshedJwt);
  });

  it('axiosInstance_unauthorized_retriesOnceWithRefreshedToken', async () => {
    const seen: Array<string | undefined> = [];
    axiosInstance.defaults.adapter = async (config) => {
      const authorization = config.headers?.Authorization?.toString();
      seen.push(authorization);
      if (seen.length === 1) {
        throw unauthorized(config);
      }
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
    setSession(jwt);
    setSessionRefresher(async () => refreshedJwt);

    const response = await axiosInstance.get('/item/list');

    expect(response.data).toEqual({ ok: true });
    expect(seen).toEqual([`Bearer ${jwt}`, `Bearer ${refreshedJwt}`]);
  });

  it('axiosInstance_unauthorizedTwice_doesNotRetryForever', async () => {
    let calls = 0;
    axiosInstance.defaults.adapter = async (config) => {
      calls += 1;
      throw unauthorized(config);
    };
    setSession(jwt);
    setSessionRefresher(async () => refreshedJwt);

    await expect(axiosInstance.get('/item/list')).rejects.toEqual({ message: 'expired' });
    expect(calls).toBe(2);
  });
});
