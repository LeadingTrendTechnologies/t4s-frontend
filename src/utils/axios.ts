import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import i18n from 'src/i18n';
import { AWS_API, AWS_API_KEY } from '../config';
import { getStoredAccessToken, isJwtAccessToken, setSession } from './jwt';
import { notifyError } from './notify';

const REQUEST_TIMEOUT_MS = 45000;

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };
type SessionRefresher = () => Promise<string | null>;

let refreshSession: SessionRefresher | null = null;

export const setSessionRefresher = (next: SessionRefresher | null) => {
  refreshSession = next;
};

const CONNECTION_ERROR_FALLBACK =
  'Could not reach the server. Check your connection and try again.';

export type ConnectionErrorBody = {
  message: string;
  isConnectionError: true;
};

export const isConnectionError = (error: unknown): error is ConnectionErrorBody =>
  !!error &&
  typeof error === 'object' &&
  (error as ConnectionErrorBody).isConnectionError === true;

export const getConnectionErrorMessage = () =>
  i18n.t('common:connectionError', { defaultValue: CONNECTION_ERROR_FALLBACK });

const connectionError = (): ConnectionErrorBody => ({
  message: getConnectionErrorMessage(),
  isConnectionError: true,
});

// No HTTP response means the request never reached the API (offline, DNS, timeout).
const isUnreachable = (error: AxiosError) => !axios.isCancel(error) && !error.response;

const axiosInstance = axios.create({
  baseURL: AWS_API,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': AWS_API_KEY,
  },
});

const applyToken = (config: RetriableConfig, token: string) => {
  const headers = AxiosHeaders.from(config.headers);
  headers.set('Authorization', `Bearer ${token}`);
  config.headers = headers;
};

const clearToken = (config: RetriableConfig) => {
  const headers = AxiosHeaders.from(config.headers);
  headers.delete('Authorization');
  config.headers = headers;
};

const resolveAccessToken = async () => {
  const stored = getStoredAccessToken();
  if (isJwtAccessToken(stored)) {
    return stored;
  }

  if (!stored || !refreshSession) {
    return null;
  }

  const refreshed = await refreshSession();
  if (!isJwtAccessToken(refreshed)) {
    return null;
  }

  setSession(refreshed);
  return refreshed;
};

const attachAccessToken = async (config: RetriableConfig) => {
  const token = await resolveAccessToken();
  if (token) {
    applyToken(config, token);
    return config;
  }

  clearToken(config);
  return config;
};

const retryUnauthorized = async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined;
  if (!config || config._retry || error.response?.status !== 401 || !refreshSession) {
    return null;
  }

  config._retry = true;
  const token = await refreshSession();
  if (!isJwtAccessToken(token)) {
    return null;
  }

  setSession(token);
  applyToken(config, token);
  return axiosInstance.request(config);
};

const rejectApiError = async (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    try {
      const retried = await retryUnauthorized(error);
      if (retried) {
        return retried;
      }
    } catch {
      // The original response is still the failure the caller should see.
    }
  }

  if (axios.isAxiosError(error) && isUnreachable(error)) {
    const body = connectionError();
    notifyError(body.message);
    return Promise.reject(body);
  }

  if (axios.isAxiosError(error) && error.response) {
    return Promise.reject(error.response.data || 'Something went wrong');
  }

  return Promise.reject('Something went wrong');
};

axiosInstance.interceptors.request.use(attachAccessToken);
axiosInstance.interceptors.response.use((response) => response, rejectApiError);

export const getApiErrorMessage = (error: unknown, fallback = 'Something went wrong') => {
  if (isConnectionError(error)) {
    return getConnectionErrorMessage();
  }

  if (typeof error === 'string') {
    return error || fallback;
  }

  if (error && typeof error === 'object') {
    const body = error as { error?: unknown; message?: unknown };

    if (typeof body.error === 'string' && body.error) {
      return body.error;
    }

    if (typeof body.message === 'string' && body.message) {
      return body.message;
    }
  }

  return fallback;
};

export default axiosInstance;
