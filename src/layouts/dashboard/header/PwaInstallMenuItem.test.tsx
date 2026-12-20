import { MenuList } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'src/test/registerMocks';
import 'src/utils/pwaInstall';
import { vi } from 'vitest';
import PwaInstallMenuItem from './PwaInstallMenuItem';

const authState = vi.hoisted(() => ({
  isAuthenticated: true,
}));

vi.mock('src/hooks/useAuth', () => ({
  default: () => authState,
}));

const setUserAgent = (value: string) => {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value,
  });
};

const setStandalone = (matches: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: query === '(display-mode: standalone)' ? matches : false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
};

const renderItem = (onShowInstructions = vi.fn()) =>
  render(
    <MenuList>
      <PwaInstallMenuItem onDone={vi.fn()} onShowInstructions={onShowInstructions} />
    </MenuList>
  );

describe('PwaInstallMenuItem', () => {
  const originalUserAgent = navigator.userAgent;

  beforeEach(() => {
    authState.isAuthenticated = true;
    setStandalone(false);
    setUserAgent('Mozilla/5.0 Chrome/120.0.0.0');
    Object.defineProperty(navigator, 'standalone', {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    window.dispatchEvent(new Event('appinstalled'));
    setUserAgent(originalUserAgent);
    setStandalone(false);
  });

  it('PwaInstallMenuItem_signedInChromiumPrompt_showsInstall', () => {
    const event = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    event.prompt = vi.fn();
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
    window.dispatchEvent(event);

    renderItem();

    expect(screen.getByRole('menuitem', { name: 'common:pwa.install' })).toBeInTheDocument();
  });

  it('PwaInstallMenuItem_signedOut_hidesInstall', () => {
    authState.isAuthenticated = false;
    const event = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    event.prompt = vi.fn();
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
    window.dispatchEvent(event);

    const { container } = renderItem();

    expect(container.querySelector('[role="menuitem"]')).toBeNull();
  });

  it('PwaInstallMenuItem_standalone_hidesInstall', () => {
    setStandalone(true);
    const event = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    event.prompt = vi.fn();
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
    window.dispatchEvent(event);

    const { container } = renderItem();

    expect(container.querySelector('[role="menuitem"]')).toBeNull();
  });

  it('PwaInstallMenuItem_signedInWithoutPrompt_opensInstructions', async () => {
    const onShowInstructions = vi.fn();
    const user = userEvent.setup();

    renderItem(onShowInstructions);
    await user.click(screen.getByRole('menuitem', { name: 'common:pwa.install' }));

    expect(onShowInstructions).toHaveBeenCalledTimes(1);
  });
});
