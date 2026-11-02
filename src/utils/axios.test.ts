import { AxiosError, InternalAxiosRequestConfig } from 'axios';
import axiosInstance, { setSessionRefresher } from './axios';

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
  });

  it('axiosInstance_request_timesOutInsteadOfHanging', () => {
    expect(axiosInstance.defaults.timeout).toBe(45000);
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
    setSessionRefresher(async () => 'fresh-token');

    const response = await axiosInstance.get('/item/list');

    expect(response.data).toEqual({ ok: true });
    expect(seen).toEqual([undefined, 'Bearer fresh-token']);
  });

  it('axiosInstance_unauthorizedTwice_doesNotRetryForever', async () => {
    let calls = 0;
    axiosInstance.defaults.adapter = async (config) => {
      calls += 1;
      throw unauthorized(config);
    };
    setSessionRefresher(async () => 'fresh-token');

    await expect(axiosInstance.get('/item/list')).rejects.toEqual({ message: 'expired' });
    expect(calls).toBe(2);
  });
});
