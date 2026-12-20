import type { CognitoAuth } from 'amazon-cognito-identity-js';
import { COGNITO_API } from '../config';
import storageKeys from '../constants/storageKeys';
import { isStandaloneDisplay } from './pwaDisplay';

type CognitoModule = typeof import('amazon-cognito-identity-js');

const AUTH_KEY_PREFIX = 'CognitoIdentityServiceProvider.';
const PWA_STORAGE_NAMESPACE = 'pwa';
const PWA_KEY_PREFIX = `${PWA_STORAGE_NAMESPACE}.`;

// Matches Cognito's default refresh-token lifetime, which the website still uses.
export const WEBSITE_SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

let cognitoModulePromise: Promise<CognitoModule> | null = null;
let cognitoAuth: CognitoAuth | null = null;
let cognitoAuthPromise: Promise<CognitoAuth> | null = null;
let cognitoAuthStandalone: boolean | null = null;

const cognitoKeyPrefix = () => (isStandaloneDisplay() ? PWA_KEY_PREFIX : '');

const isWebsiteCognitoKey = (key: string) =>
  key.startsWith(AUTH_KEY_PREFIX) && !key.startsWith(PWA_KEY_PREFIX);

const isActiveCognitoKey = (key: string) => {
  const prefix = cognitoKeyPrefix();
  if (prefix) {
    return key.startsWith(`${prefix}${AUTH_KEY_PREFIX}`);
  }
  return isWebsiteCognitoKey(key);
};

const listStorageKeys = () => {
  const keys: string[] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key) {
      keys.push(key);
    }
  }
  return keys;
};

export const hasCachedCognitoUser = () =>
  listStorageKeys().some((key) => isActiveCognitoKey(key) && key.endsWith('.LastAuthUser'));

export type CachedCognitoSession = {
  username: string;
  accessToken: string | null;
  idToken: string | null;
  refreshToken: string | null;
};

export const readCachedCognitoSession = (): CachedCognitoSession | null => {
  const lastAuthUserKey = listStorageKeys().find(
    (key) => isActiveCognitoKey(key) && key.endsWith('.LastAuthUser')
  );
  if (!lastAuthUserKey) {
    return null;
  }

  const username = localStorage.getItem(lastAuthUserKey);
  if (!username) {
    return null;
  }

  const base = `${lastAuthUserKey.slice(0, -'LastAuthUser'.length)}${username}`;
  return {
    username,
    accessToken: localStorage.getItem(`${base}.accessToken`),
    idToken: localStorage.getItem(`${base}.idToken`),
    refreshToken: localStorage.getItem(`${base}.refreshToken`),
  };
};

export const migrateStandaloneCognitoSession = () => {
  if (!isStandaloneDisplay() || hasCachedCognitoUser()) {
    return;
  }

  listStorageKeys()
    .filter(isWebsiteCognitoKey)
    .forEach((key) => {
      const value = localStorage.getItem(key);
      if (value !== null) {
        localStorage.setItem(`${PWA_KEY_PREFIX}${key}`, value);
      }
    });

  const websiteToken = localStorage.getItem(storageKeys.accessToken);
  if (websiteToken && !localStorage.getItem(storageKeys.pwaAccessToken)) {
    localStorage.setItem(storageKeys.pwaAccessToken, websiteToken);
  }
};

export const markWebsiteSignedIn = () => {
  if (!isStandaloneDisplay()) {
    localStorage.setItem(storageKeys.signedInAt, String(Date.now()));
  }
};

export const clearWebsiteSignedIn = () => {
  localStorage.removeItem(storageKeys.signedInAt);
};

export const isWebsiteSessionExpired = () => {
  if (isStandaloneDisplay()) {
    return false;
  }

  const raw = localStorage.getItem(storageKeys.signedInAt);
  if (!raw) {
    return false;
  }

  const startedAt = Number(raw);
  if (!Number.isFinite(startedAt)) {
    return false;
  }

  return Date.now() - startedAt > WEBSITE_SESSION_MAX_AGE_MS;
};

export const persistPwaStorage = () => {
  if (!isStandaloneDisplay()) {
    return;
  }

  void navigator.storage?.persist?.();
};

const loadCognito = () => {
  if (!cognitoModulePromise) {
    cognitoModulePromise = import('amazon-cognito-identity-js');
  }
  return cognitoModulePromise;
};

export const getCognitoAuth = () => {
  const standalone = isStandaloneDisplay();
  if (cognitoAuth && cognitoAuthStandalone === standalone) {
    return Promise.resolve(cognitoAuth);
  }
  if (cognitoAuthPromise && cognitoAuthStandalone === standalone) {
    return cognitoAuthPromise;
  }

  cognitoAuth = null;
  cognitoAuthStandalone = standalone;
  cognitoAuthPromise = loadCognito().then((cognitoModule) => {
    const config = {
      userPoolId: COGNITO_API.userPoolId || '',
      clientId: COGNITO_API.clientId || '',
      ...(standalone
        ? {
            tokenStorage: cognitoModule.createNamespacedStorage(
              cognitoModule.localStorageAdapter,
              PWA_STORAGE_NAMESPACE
            ),
          }
        : {}),
    };
    cognitoAuth = new cognitoModule.CognitoAuth(config);
    return cognitoAuth;
  });
  return cognitoAuthPromise;
};
