import { vi } from 'vitest';
import { getCurrentPushSubscription, unsubscribeThisDevice } from './pushNotifications';

vi.mock('src/api/push', () => ({
  deletePushSubscription: vi.fn(),
  getPushPublicKey: vi.fn(),
  getPushSubscription: vi.fn(),
  savePushSubscription: vi.fn(),
  updatePushSubscription: vi.fn(),
}));

describe('pushNotifications', () => {
  const getRegistration = vi.fn();
  const ready = new Promise(() => undefined);

  beforeEach(() => {
    getRegistration.mockReset();
    vi.stubGlobal('Notification', {});
    vi.stubGlobal('PushManager', {});
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistration,
        ready,
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('getCurrentPushSubscription_noRegistration_returnsNullWithoutWaitingForReady', async () => {
    getRegistration.mockResolvedValue(undefined);

    await expect(getCurrentPushSubscription()).resolves.toBeNull();
    expect(getRegistration).toHaveBeenCalled();
  });

  it('unsubscribeThisDevice_noRegistration_resolves', async () => {
    getRegistration.mockResolvedValue(undefined);

    await expect(unsubscribeThisDevice()).resolves.toBeUndefined();
  });
});
