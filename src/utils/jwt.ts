import { jwtDecode } from 'jwt-decode';
import storageKeys from 'src/constants/storageKeys';
import { isStandaloneDisplay } from './pwaDisplay';

const jwtAccessTokenPattern = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const accessTokenKey = () =>
  isStandaloneDisplay() ? storageKeys.pwaAccessToken : storageKeys.accessToken;

const getStoredAccessToken = () => localStorage.getItem(accessTokenKey());

const isJwtAccessToken = (accessToken: string | null | undefined): accessToken is string =>
  typeof accessToken === 'string' && jwtAccessTokenPattern.test(accessToken);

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
  if (isJwtAccessToken(accessToken)) {
    localStorage.setItem(accessTokenKey(), accessToken);
    return;
  }

  localStorage.removeItem(accessTokenKey());
};

export { getStoredAccessToken, getTokenExpiration, isJwtAccessToken, isValidToken, setSession };
