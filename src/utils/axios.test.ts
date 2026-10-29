import { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { awsAxiosInstance, setSessionRefresher } from './axios';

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
  const originalAdapter = awsAxiosInstance.defaults.adapter;

  afterEach(() => {
    awsAxiosInstance.defaults.adapter = originalAdapter;
    setSessionRefresher(null);
  });

  it('awsAxiosInstance_request_timesOutInsteadOfHanging', () => {
    expect(awsAxiosInstance.defaults.timeout).toBe(45000);
  });

  it('awsAxiosInstance_unauthorized_retriesOnceWithRefreshedToken', async () => {
    const seen: Array<string | undefined> = [];
    awsAxiosInstance.defaults.adapter = async (config) => {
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

    const response = await awsAxiosInstance.get('/item/list');

    expect(response.data).toEqual({ ok: true });
    expect(seen).toEqual([undefined, 'Bearer fresh-token']);
  });

  it('awsAxiosInstance_unauthorizedTwice_doesNotRetryForever', async () => {
    let calls = 0;
    awsAxiosInstance.defaults.adapter = async (config) => {
      calls += 1;
      throw unauthorized(config);
    };
    setSessionRefresher(async () => 'fresh-token');

    await expect(awsAxiosInstance.get('/item/list')).rejects.toEqual({ message: 'expired' });
    expect(calls).toBe(2);
  });
});
