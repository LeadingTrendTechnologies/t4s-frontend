import { Box, Typography } from '@mui/material';
import { PATH_PAGE } from 'src/routes/paths';
import LegalPage, { LegalLink } from './LegalPage';

export default function CookiePolicy() {
  const items = [
    {
      name: 'accessToken',
      purpose: 'Keeps a staff member signed in to the admin area in a regular browser.',
    },
    {
      name: 'pwaAccessToken',
      purpose:
        'Keeps a staff member signed in to the installed app until they tap Logout.',
    },
    {
      name: 'signedInAt',
      purpose: 'Records when a website sign-in started, so that browser session can end on its usual schedule.',
    },
    {
      name: 'shopper',
      purpose: 'Identifies the teacher for the current shopping visit.',
    },
    {
      name: 'cart',
      purpose: 'Holds the items selected during that visit.',
    },
    {
      name: 'timer',
      purpose: 'Stores the checkout time limit for that visit.',
    },
    {
      name: 'checkoutInfo',
      purpose:
        'Keeps a record of the checkout you just finished. It is removed when you start another visit.',
    },
    {
      name: 'settings',
      purpose: 'Remembers display preferences, such as light or dark mode.',
    },
    {
      name: 'cookieConsent',
      purpose: 'Records that you accepted the notice on the public pages.',
    },
  ];

  return (
    <LegalPage title="Cookie Policy">
      <Box sx={{ mb: 2 }}>
        <Typography variant="h3">Cookie Policy</Typography>
        <Typography variant="body1">Last updated: December 20, 2026</Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 2 }}>
        This page describes information this website stores in your browser. We use the
        browser&apos;s local storage. We do not set advertising cookies, and we do not load
        third-party analytics scripts.
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        This storage is required to run the site. The shop and staff sign-in do not work without
        it. The notice at the bottom of public pages records that you have seen this explanation.
        Choosing Accept does not turn on any extra tracking. The site keeps the items below either
        way.
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">What we store</Typography>
        <Box component="ul" sx={{ px: 3 }}>
          {items.map((item) => (
            <li key={item.name}>
              <Typography variant="body1">
                <strong>{item.name}</strong> — {item.purpose}
              </Typography>
            </li>
          ))}
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Your choices</Typography>
        <Typography variant="body1">
          You can remove this data by clearing site data for this website in your browser. Clearing
          it signs staff out and ends an in-progress shopping visit.
        </Typography>
      </Box>

      <Typography variant="body1">
        How we handle personal information is described in our{' '}
        <LegalLink to={PATH_PAGE.privacy}>Privacy Policy</LegalLink>.
      </Typography>
    </LegalPage>
  );
}
