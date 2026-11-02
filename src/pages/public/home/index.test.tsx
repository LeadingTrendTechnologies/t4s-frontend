import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import 'src/test/registerMocks';
import HomePage from './index';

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

const renderHomePage = () =>
  render(
    <HelmetProvider>
      <HomePage />
    </HelmetProvider>
  );

describe('HomePage', () => {
  const originalPlatform = navigator.platform;

  afterEach(() => {
    setPlatform(originalPlatform);
  });

  it('HomePage_mount_setsDocumentTitle', async () => {
    renderHomePage();

    await waitFor(() => expect(document.title).toBe('Home | T4S'));
  });

  it('HomePage_mount_showsNameAndMission', () => {
    renderHomePage();

    expect(screen.getByRole('heading', { name: 'common:name' })).toBeInTheDocument();
    expect(screen.getByText('common:mission')).toBeInTheDocument();
  });

  it('HomePage_mount_showsBannerTitle', () => {
    renderHomePage();

    expect(screen.getByText('home:banner.title')).toBeInTheDocument();
  });

  it('HomePage_mount_showsBackgroundAndHeroImages', () => {
    renderHomePage();

    const background = screen.getByRole('img', { name: 'School supplies on a chalkboard' });
    expect(background).toHaveAttribute('src', '/images/background.webp');
    expect(background).toHaveAttribute('fetchpriority', 'high');
    expect(background).toHaveAttribute('width', '824');
    expect(background).toHaveAttribute('height', '1646');
    expect(background.parentElement?.querySelector('source')).toHaveAttribute(
      'srcset',
      '/images/background-wide.webp'
    );

    expect(screen.getByRole('img', { name: 'Cartoon children jumping' })).toHaveAttribute(
      'src',
      '/images/children.webp'
    );
    expect(screen.getByRole('img', { name: 'Kiwanis International logo' })).toHaveAttribute(
      'src',
      '/images/logo-hero.webp'
    );
  });

  it('HomePage_nonIos_linksBannerToGoogleMaps', async () => {
    setPlatform('Win32');
    renderHomePage();

    const bannerLink = await screen.findByRole('link', { name: 'home:banner.subtitle' });

    expect(bannerLink).toHaveAttribute('target', '_blank');
    expect(bannerLink).toHaveAttribute('href', googleMapsHref);
  });

  it('HomePage_ios_linksBannerToAppleMaps', async () => {
    setPlatform('iPhone');
    renderHomePage();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'home:banner.subtitle' })).toHaveAttribute(
        'href',
        appleMapsHref
      )
    );
  });
});
