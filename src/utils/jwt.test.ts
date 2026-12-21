import storageKeys from 'src/constants/storageKeys';
import { getStoredAccessToken, isJwtAccessToken, setSession } from './jwt';

describe('jwt', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('isJwtAccessToken_threeParts_returnsTrue', () => {
    expect(isJwtAccessToken('header.payload.signature')).toBe(true);
  });

  it('isJwtAccessToken_opaqueValue_returnsFalse', () => {
    expect(isJwtAccessToken('dummy')).toBe(false);
  });

  it('setSession_jwt_storesToken', () => {
    setSession('header.payload.signature');

    expect(getStoredAccessToken()).toBe('header.payload.signature');
  });

  it('setSession_opaqueValue_clearsStoredToken', () => {
    localStorage.setItem(storageKeys.accessToken, 'header.payload.signature');

    setSession('dummy');

    expect(getStoredAccessToken()).toBeNull();
  });
});
