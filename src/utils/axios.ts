import axios from 'axios';
// config
import { HOST_API, AWS_API, AWS_API_KEY } from '../config';

// ----------------------------------------------------------------------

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

export { axiosInstance, awsAxiosInstance };
