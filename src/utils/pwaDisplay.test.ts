import { isShopTimerActive, isStandaloneAllowedPath, isStandaloneShopPath } from './pwaDisplay';

describe('isShopTimerActive', () => {
  it('isShopTimerActive_futureDeadline_returnsTrue', () => {
    expect(isShopTimerActive(new Date(Date.now() + 60_000).toISOString())).toBe(true);
  });

  it('isShopTimerActive_missingOrExpired_returnsFalse', () => {
    expect(isShopTimerActive(null)).toBe(false);
    expect(isShopTimerActive(new Date(Date.now() - 1_000).toISOString())).toBe(false);
  });
});

describe('isStandaloneAllowedPath', () => {
  it('isStandaloneAllowedPath_staffAndLegal_returnsTrue', () => {
    expect(isStandaloneAllowedPath('/login')).toBe(true);
    expect(isStandaloneAllowedPath('/admin/dashboard')).toBe(true);
    expect(isStandaloneAllowedPath('/cookie-policy')).toBe(true);
    expect(isStandaloneAllowedPath('/shop')).toBe(true);
    expect(isStandaloneAllowedPath('/checkout-success')).toBe(true);
  });

  it('isStandaloneAllowedPath_publicPages_returnsFalse', () => {
    expect(isStandaloneAllowedPath('/')).toBe(false);
    expect(isStandaloneAllowedPath('/reservation')).toBe(false);
  });
});

describe('isStandaloneShopPath', () => {
  it('isStandaloneShopPath_shopAndReceipt_returnsTrue', () => {
    expect(isStandaloneShopPath('/shop')).toBe(true);
    expect(isStandaloneShopPath('/checkout-success')).toBe(true);
  });

  it('isStandaloneShopPath_otherPages_returnsFalse', () => {
    expect(isStandaloneShopPath('/')).toBe(false);
    expect(isStandaloneShopPath('/admin/dashboard')).toBe(false);
  });
});
