import axios, { AxiosError } from 'axios';
import i18n from 'src/i18n';
import { HOST_API, AWS_API, AWS_API_KEY } from '../config';
import { notifyError } from './notify';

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

const rejectApiError = (error: unknown) => {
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

const axiosInstance = axios.create({
  baseURL: HOST_API,
});

axiosInstance.interceptors.response.use((response) => response, rejectApiError);

const awsAxiosInstance = axios.create({
  baseURL: AWS_API,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': AWS_API_KEY,
  },
});

awsAxiosInstance.interceptors.response.use((response) => response, rejectApiError);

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

export { axiosInstance, awsAxiosInstance };
