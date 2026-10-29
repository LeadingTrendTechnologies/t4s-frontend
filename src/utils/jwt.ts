import jwtDecode from 'jwt-decode';
//
import { axiosInstance, awsAxiosInstance } from './axios';
import storageKeys from 'src/constants/storageKeys';

// ----------------------------------------------------------------------

const getTokenExpiration = (accessToken: string) => {
  if (!accessToken) {
    return null;
  }

  try {
    const decoded = jwtDecode<{ exp?: number }>(accessToken);
    return typeof decoded.exp === 'number' ? decoded.exp : null;
  } catch {
    return null;
  }
};

const isValidToken = (accessToken: string) => {
  const expiresAt = getTokenExpiration(accessToken);
  if (!expiresAt) {
    return false;
  }

  return expiresAt > Date.now() / 1000;
};

const setSession = (accessToken: string | null) => {
  if (accessToken) {
    localStorage.setItem(storageKeys.accessToken, accessToken);
    axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
    awsAxiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  } else {
    localStorage.removeItem(storageKeys.accessToken);
    delete axiosInstance.defaults.headers.common.Authorization;
    delete awsAxiosInstance.defaults.headers.common.Authorization;
  }
};

export { getTokenExpiration, isValidToken, setSession };
