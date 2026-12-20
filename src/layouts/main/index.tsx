import { useState } from 'react';
import { useLocation, Outlet } from 'react-router';
// @mui
import { Box, Stack } from '@mui/material';
// components
//
import CookieConsent, { acceptCookieConsent, hasAcceptedCookieConsent } from './CookieConsent';
import MainFooter from './MainFooter';
import MainHeader from './MainHeader';
import { isStandaloneDisplay } from 'src/utils/pwaDisplay';

// ----------------------------------------------------------------------

export default function MainLayout() {
  const { pathname } = useLocation();
  const [accepted, setAccepted] = useState(hasAcceptedCookieConsent);

  const isHome = pathname === '/';
  const isShopping = pathname === '/shop';
  const showFooter = !isHome && !isShopping && !isStandaloneDisplay();

  const onAccept = () => {
    acceptCookieConsent();
    setAccepted(true);
  };

  return (
    <Stack
      sx={{
        minHeight: 1,
        pb: !accepted && showFooter ? 'var(--cookie-bar-height, 96px)' : 0,
      }}
    >
      <MainHeader />

      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          pt: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <Outlet />
      </Box>

      {showFooter && <MainFooter />}
      <CookieConsent open={!accepted} onAccept={onAccept} />
    </Stack>
  );
}
