import { render, screen } from '@testing-library/react';
import { useSnackbar } from 'notistack';
import { ReactNode, useEffect } from 'react';
import { SettingsProvider } from 'src/contexts/SettingsContext';
import ThemeProvider from 'src/theme';
import NotistackProvider from './NotistackProvider';

function ShowSnackbar({
  message,
  variant,
}: {
  message: string;
  variant?: 'success' | 'error' | 'warning' | 'info';
}) {
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    enqueueSnackbar(message, { variant, persist: true });
  }, [enqueueSnackbar, message, variant]);

  return null;
}

function renderProvider(ui: ReactNode) {
  return render(
    <SettingsProvider>
      <ThemeProvider>
        <NotistackProvider>{ui}</NotistackProvider>
      </ThemeProvider>
    </SettingsProvider>
  );
}

describe('NotistackProvider', () => {
  it('NotistackProvider_snackbarContainer_includesSafeAreaOffset', () => {
    renderProvider(<div>content</div>);

    const styles = Array.from(document.querySelectorAll('style'))
      .map((node) => node.textContent ?? '')
      .join('\n');

    expect(styles).toContain('.notistack-SnackbarContainer');
    expect(styles).toContain('env(safe-area-inset-top, 0px)');
    expect(styles).toContain('env(safe-area-inset-left, 0px)');
    expect(styles).toContain('env(safe-area-inset-right, 0px)');
  });

  it('NotistackProvider_successSnackbar_rendersReadableTintedContent', async () => {
    renderProvider(<ShowSnackbar message="Delete success!" variant="success" />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Delete success!');
    expect(alert).toHaveStyle({
      color: '#08660D',
      backgroundColor: '#E9FCD4',
    });
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('NotistackProvider_errorSnackbar_rendersReadableTintedContent', async () => {
    renderProvider(
      <ShowSnackbar message="Error when deleting item, please try again." variant="error" />
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Error when deleting item, please try again.');
    expect(alert).toHaveStyle({
      color: '#7A0C2E',
      backgroundColor: '#FFE7D9',
    });
  });
});
