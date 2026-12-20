import { render } from '@testing-library/react';
import { SettingsProvider } from 'src/contexts/SettingsContext';
import ThemeProvider from 'src/theme';
import NotistackProvider from './NotistackProvider';

describe('NotistackProvider', () => {
  it('NotistackProvider_snackbarContainer_includesSafeAreaOffset', () => {
    render(
      <SettingsProvider>
        <ThemeProvider>
          <NotistackProvider>
            <div>content</div>
          </NotistackProvider>
        </ThemeProvider>
      </SettingsProvider>
    );

    const styles = Array.from(document.querySelectorAll('style'))
      .map((node) => node.textContent ?? '')
      .join('\n');

    expect(styles).toContain('.notistack-SnackbarContainer');
    expect(styles).toContain('env(safe-area-inset-top, 0px)');
    expect(styles).toContain('env(safe-area-inset-left, 0px)');
    expect(styles).toContain('env(safe-area-inset-right, 0px)');
  });
});
