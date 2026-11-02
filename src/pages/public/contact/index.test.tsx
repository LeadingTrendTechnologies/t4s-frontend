import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { useGetData } from 'src/hooks/useQueryHook';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Contact from './index';

vi.mock('google-map-react', () => ({
  default: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="contact-map">{children}</div>
  ),
}));

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>('src/hooks/useQueryHook');
  return { ...actual, useGetData: vi.fn() };
});

const googleMapsHref =
  'https://www.google.com/maps/dir//41.575335241163046,-85.83142197895535/@41.575335241163046,-85.83142197895535,12z';
const appleMapsHref =
  'maps://maps.google.com/maps?daddr=41.575335241163046,-85.83142197895535&amp;ll=';

const setPlatform = (platform: string) => {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    value: platform,
  });
};

const renderContact = () =>
  render(
    <HelmetProvider>
      <Contact />
    </HelmetProvider>
  );

describe('Contact', () => {
  const originalPlatform = navigator.platform;

  beforeEach(() => {
    vi.mocked(useGetData).mockReturnValue({ data: ['Lincoln'] } as ReturnType<typeof useGetData>);
  });

  afterEach(() => {
    setPlatform(originalPlatform);
  });

  it('Contact_mount_showsHeadingEmailAndForm', async () => {
    renderContact();

    expect(screen.getByText('contact:titlePart1')).toBeInTheDocument();
    expect(screen.getByText('contact:titlePart2')).toBeInTheDocument();
    expect(screen.getByText('kiwanis.tools4schools@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('contact:formTitle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'contact:form.submitNow' })).toBeInTheDocument();
    expect(await screen.findByTestId('contact-map')).toBeInTheDocument();
  });

  it('Contact_nonIos_linksAddressToGoogleMaps', async () => {
    setPlatform('Win32');
    renderContact();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'contact:address' })).toHaveAttribute(
        'href',
        googleMapsHref
      )
    );
  });

  it('Contact_ios_linksAddressToAppleMaps', async () => {
    setPlatform('iPhone');
    renderContact();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'contact:address' })).toHaveAttribute(
        'href',
        appleMapsHref
      )
    );
  });
});
