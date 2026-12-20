import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'src/test/registerMocks';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { vi } from 'vitest';
import { PushNotifications } from './PushNotifications';

const pushApi = vi.hoisted(() => ({
  getCurrentPushSubscription: vi.fn(),
  enablePushNotifications: vi.fn(),
  disablePushNotifications: vi.fn(),
  getPushPreferences: vi.fn(),
  updatePushPreferences: vi.fn(),
  isPushSupported: vi.fn(),
}));

const display = vi.hoisted(() => ({
  isIosDevice: vi.fn(),
  isStandaloneDisplay: vi.fn(),
}));

vi.mock('src/utils/pushNotifications', () => pushApi);
vi.mock('src/utils/pwaDisplay', () => display);

describe('PushNotifications', () => {
  beforeEach(() => {
    enqueueSnackbar.mockReset();
    pushApi.getCurrentPushSubscription.mockReset();
    pushApi.enablePushNotifications.mockReset();
    pushApi.disablePushNotifications.mockReset();
    pushApi.getPushPreferences.mockReset();
    pushApi.updatePushPreferences.mockReset();
    pushApi.isPushSupported.mockReset();
    pushApi.getPushPreferences.mockResolvedValue({ contact: true, feedback: true });
    pushApi.updatePushPreferences.mockResolvedValue(undefined);
    display.isIosDevice.mockReset();
    display.isStandaloneDisplay.mockReset();
    pushApi.isPushSupported.mockReturnValue(true);
    display.isIosDevice.mockReturnValue(false);
    display.isStandaloneDisplay.mockReturnValue(false);
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      value: { permission: 'default' },
    });
  });

  it('PushNotifications_unsupportedBrowser_explainsSupport', async () => {
    pushApi.isPushSupported.mockReturnValue(false);

    render(<PushNotifications />);

    expect(await screen.findByText('common:push.unsupported')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'common:push.enable' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: 'common:push.contact' })).not.toBeInTheDocument();
  });

  it('PushNotifications_iosBrowser_asksToInstall', async () => {
    pushApi.isPushSupported.mockReturnValue(false);
    display.isIosDevice.mockReturnValue(true);
    display.isStandaloneDisplay.mockReturnValue(false);

    render(<PushNotifications />);

    expect(await screen.findByText('common:push.iosInstall')).toBeInTheDocument();
  });

  it('PushNotifications_permissionDenied_explainsSettings', async () => {
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      value: { permission: 'denied' },
    });

    render(<PushNotifications />);

    expect(await screen.findByText('common:push.denied')).toBeInTheDocument();
  });

  it('PushNotifications_noSubscription_enablesOnClick', async () => {
    const user = userEvent.setup();
    pushApi.getCurrentPushSubscription.mockResolvedValue(null);
    pushApi.enablePushNotifications.mockResolvedValue('granted');

    render(<PushNotifications />);

    await user.click(await screen.findByRole('button', { name: 'common:push.enable' }));

    expect(pushApi.enablePushNotifications).toHaveBeenCalled();
    expect(await screen.findByText('common:push.enabled')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'common:push.contact' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'common:push.feedback' })).toBeChecked();
  });

  it('PushNotifications_existingSubscription_disablesOnClick', async () => {
    const user = userEvent.setup();
    pushApi.getCurrentPushSubscription.mockResolvedValue({ endpoint: 'https://push.example/sub' });
    pushApi.disablePushNotifications.mockResolvedValue(undefined);

    render(<PushNotifications />);

    expect(await screen.findByRole('switch', { name: 'common:push.contact' })).toBeChecked();
    await user.click(await screen.findByRole('button', { name: 'common:push.disable' }));

    expect(pushApi.disablePushNotifications).toHaveBeenCalled();
    expect(await screen.findByText('common:push.disabled')).toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: 'common:push.contact' })).not.toBeInTheDocument();
  });

  it('PushNotifications_enabled_loadsSavedFlags', async () => {
    pushApi.getCurrentPushSubscription.mockResolvedValue({ endpoint: 'https://push.example/sub' });
    pushApi.getPushPreferences.mockResolvedValue({ contact: false, feedback: true });

    render(<PushNotifications />);

    expect(await screen.findByRole('switch', { name: 'common:push.contact' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'common:push.feedback' })).toBeChecked();
  });

  it('PushNotifications_toggleContact_savesPreference', async () => {
    const user = userEvent.setup();
    pushApi.getCurrentPushSubscription.mockResolvedValue({ endpoint: 'https://push.example/sub' });

    render(<PushNotifications />);

    await user.click(await screen.findByRole('switch', { name: 'common:push.contact' }));

    expect(pushApi.updatePushPreferences).toHaveBeenCalledWith({ contact: false });
    expect(screen.getByRole('switch', { name: 'common:push.contact' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'common:push.feedback' })).toBeChecked();
  });

  it('PushNotifications_toggleFails_restoresSwitch', async () => {
    const user = userEvent.setup();
    pushApi.getCurrentPushSubscription.mockResolvedValue({ endpoint: 'https://push.example/sub' });
    pushApi.updatePushPreferences.mockRejectedValue({ message: 'save failed' });

    render(<PushNotifications />);

    await user.click(await screen.findByRole('switch', { name: 'common:push.contact' }));

    expect(await screen.findByRole('switch', { name: 'common:push.contact' })).toBeChecked();
    expect(enqueueSnackbar).toHaveBeenCalled();
  });
});
