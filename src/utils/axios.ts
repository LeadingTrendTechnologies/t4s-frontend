import axios from 'axios';
import { HOST_API, AWS_API, AWS_API_KEY } from '../config';

const axiosInstance = axios.create({
  baseURL: HOST_API,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong')
);

const awsAxiosInstance = axios.create({
  baseURL: AWS_API,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': AWS_API_KEY,
  },
});

awsAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong')
);

export const getApiErrorMessage = (error: unknown, fallback = 'Something went wrong') => {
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
