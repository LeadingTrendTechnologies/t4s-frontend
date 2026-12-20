import { jwtDecode } from 'jwt-decode';
import axiosInstance from './axios';
import storageKeys from 'src/constants/storageKeys';
import { isStandaloneDisplay } from './pwaDisplay';

const accessTokenKey = () =>
  isStandaloneDisplay() ? storageKeys.pwaAccessToken : storageKeys.accessToken;

const getStoredAccessToken = () => localStorage.getItem(accessTokenKey());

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
    localStorage.setItem(accessTokenKey(), accessToken);
    axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  } else {
    localStorage.removeItem(accessTokenKey());
    delete axiosInstance.defaults.headers.common.Authorization;
  }
};

export { getStoredAccessToken, getTokenExpiration, isValidToken, setSession };
