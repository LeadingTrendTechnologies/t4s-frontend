import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'src/test/registerMocks';
import { vi } from 'vitest';
import PwaInstallDialog from './PwaInstallDialog';

const setUserAgent = (value: string) => {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value,
  });
};

describe('PwaInstallDialog', () => {
  const originalUserAgent = navigator.userAgent;

  afterEach(() => {
    setUserAgent(originalUserAgent);
    Object.defineProperty(navigator, 'platform', {
      configurable: true,
      value: 'MacIntel',
    });
  });

  it('PwaInstallDialog_chrome_showsOnlyChromiumSteps', () => {
    setUserAgent('Mozilla/5.0 Chrome/120.0.0.0');

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.installTitle')).toBeInTheDocument();
    expect(screen.getByText('common:pwa.browsers.chromium.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.chromium.step1')).toBeInTheDocument();
    expect(screen.getByText('2. common:pwa.browsers.chromium.step2')).toBeInTheDocument();
    expect(screen.getByText('3. common:pwa.browsers.chromium.step3')).toBeInTheDocument();
    expect(screen.getByText('4. common:pwa.browsers.chromium.step4')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.chromium.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.android.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.ios.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.safari.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.firefox.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_iphone_showsOnlyIosSteps', () => {
    setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)');

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.ios.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.ios.step1')).toBeInTheDocument();
    expect(screen.getByText('2. common:pwa.browsers.ios.step2')).toBeInTheDocument();
    expect(screen.getByText('6. common:pwa.browsers.ios.step6')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.chromium.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.android.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.safari.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.firefox.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_edgeIphone_showsOnlyEdgeIosSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 EdgiOS/120.0.2210.86 Mobile/15E148 Safari/605.1.15'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.edgeIos.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.edgeIos.step1')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.edgeIos.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.ios.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.chromium.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_androidChrome_showsOnlyAndroidSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.android.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.android.step1')).toBeInTheDocument();
    expect(screen.getByText('4. common:pwa.browsers.android.step4')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.androidSamsung.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.chromium.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_androidEdge_showsOnlyAndroidEdgeSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 EdgA/120.0.2210.91'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.androidEdge.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.androidEdge.step1')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.android.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.edge.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_androidFirefox_showsOnlyAndroidFirefoxSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (Android 14; Mobile; rv:120.0) Gecko/120.0 Firefox/120.0'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.androidFirefox.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.androidFirefox.step1')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.android.title')).not.toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.firefox.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_samsungInternet_showsOnlySamsungSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.androidSamsung.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.androidSamsung.step1')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.androidSamsung.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.android.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_chromeIphone_showsOnlyChromeIosSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.chromeIos.title')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.chromeIos.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.ios.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_firefoxIphone_showsOnlyFirefoxIosSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.firefoxIos.title')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.firefoxIos.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.ios.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_desktopEdge_showsOnlyEdgeSteps', () => {
    setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.2210.91'
    );

    render(<PwaInstallDialog open onClose={vi.fn()} />);

    expect(screen.getByText('common:pwa.browsers.edge.title')).toBeInTheDocument();
    expect(screen.getByText('1. common:pwa.browsers.edge.step1')).toBeInTheDocument();
    expect(screen.getByText('5. common:pwa.browsers.edge.step5')).toBeInTheDocument();
    expect(screen.queryByText('common:pwa.browsers.chromium.title')).not.toBeInTheDocument();
  });

  it('PwaInstallDialog_close_callsOnClose', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<PwaInstallDialog open onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'common:pwa.close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
