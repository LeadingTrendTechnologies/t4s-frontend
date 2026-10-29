import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Background from 'src/assets/background.jpg';
import Kids from 'src/assets/compressed-children.png';
import Logo from 'src/assets/compressed-logo.png';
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

    expect(screen.getByRole('img', { name: 'overlay' })).toHaveAttribute('src', Background);

    const heroImages = screen.getAllByRole('img', { name: 'hero' });
    expect(heroImages[0]).toHaveAttribute('src', Kids);
    expect(heroImages[1]).toHaveAttribute('src', Logo);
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
