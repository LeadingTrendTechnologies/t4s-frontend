import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { styled } from '@mui/material/styles';
import { Link } from '@mui/material';
import Page from 'src/components/Page';
import { HEADER } from 'src/config';

const RootStyle = styled('div')(({ theme }) => ({
  width: '100%',
  maxWidth: 760,
  marginLeft: 'auto',
  marginRight: 'auto',
  padding: theme.spacing(3),
  paddingTop: HEADER.MOBILE_HEIGHT + 48,
  [theme.breakpoints.up('md')]: {
    paddingTop: HEADER.MAIN_DESKTOP_HEIGHT + 48,
  },
}));

export function LegalLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link component={RouterLink} to={to}>
      {children}
    </Link>
  );
}

export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Page title={title}>
      <RootStyle>{children}</RootStyle>
    </Page>
  );
}
