import { vi } from 'vitest';
import storageKeys from 'src/constants/storageKeys';
import {
  hasCachedCognitoUser,
  isWebsiteSessionExpired,
  migrateStandaloneCognitoSession,
  readCachedCognitoSession,
  WEBSITE_SESSION_MAX_AGE_MS,
} from './cognitoAuth';

const display = vi.hoisted(() => ({
  standalone: false,
}));

vi.mock('./pwaDisplay', () => ({
  isStandaloneDisplay: () => display.standalone,
}));

const websiteUserKey = 'CognitoIdentityServiceProvider.test.LastAuthUser';
const websiteAccessKey = 'CognitoIdentityServiceProvider.test.ada.accessToken';
const websiteIdKey = 'CognitoIdentityServiceProvider.test.ada.idToken';
const websiteRefreshKey = 'CognitoIdentityServiceProvider.test.ada.refreshToken';

describe('cognitoAuth storage', () => {
  beforeEach(() => {
    display.standalone = false;
    localStorage.clear();
  });

  it('hasCachedCognitoUser_websiteKeys_ignoresPwaNamespace', () => {
    localStorage.setItem(`pwa.${websiteUserKey}`, 'ada');

    expect(hasCachedCognitoUser()).toBe(false);

    localStorage.setItem(websiteUserKey, 'ada');
    expect(hasCachedCognitoUser()).toBe(true);
  });

  it('migrateStandaloneCognitoSession_copiesWebsiteSessionOnce', () => {
    display.standalone = true;
    localStorage.setItem(websiteUserKey, 'ada');
    localStorage.setItem(websiteAccessKey, 'access');
    localStorage.setItem(websiteIdKey, 'id');
    localStorage.setItem(websiteRefreshKey, 'refresh');
    localStorage.setItem(storageKeys.accessToken, 'access');

    migrateStandaloneCognitoSession();

    expect(localStorage.getItem(`pwa.${websiteUserKey}`)).toBe('ada');
    expect(localStorage.getItem(`pwa.${websiteRefreshKey}`)).toBe('refresh');
    expect(localStorage.getItem(storageKeys.pwaAccessToken)).toBe('access');
    expect(localStorage.getItem(websiteUserKey)).toBe('ada');
    expect(readCachedCognitoSession()).toEqual({
      username: 'ada',
      accessToken: 'access',
      idToken: 'id',
      refreshToken: 'refresh',
    });

    localStorage.setItem(`pwa.${websiteRefreshKey}`, 'kept');
    migrateStandaloneCognitoSession();
    expect(localStorage.getItem(`pwa.${websiteRefreshKey}`)).toBe('kept');
  });

  it('isWebsiteSessionExpired_oldWebsiteSession_returnsTrue', () => {
    localStorage.setItem(storageKeys.signedInAt, String(Date.now() - WEBSITE_SESSION_MAX_AGE_MS - 1));
    expect(isWebsiteSessionExpired()).toBe(true);
  });

  it('isWebsiteSessionExpired_pwaOrMissingTimestamp_returnsFalse', () => {
    localStorage.setItem(storageKeys.signedInAt, String(Date.now() - WEBSITE_SESSION_MAX_AGE_MS - 1));
    display.standalone = true;
    expect(isWebsiteSessionExpired()).toBe(false);

    display.standalone = false;
    localStorage.removeItem(storageKeys.signedInAt);
    expect(isWebsiteSessionExpired()).toBe(false);
  });
});
