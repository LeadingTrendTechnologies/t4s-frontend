// @mui
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
// sections
import { Header } from 'src/components/Header';
import { DesktopCalendar } from 'src/sections/reservation/DesktopCalendar';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Reservation() {
  return (
    <Page title="Reservation">
      <RootStyle>
        <Header
          title="Reservation"
          subtitle="Currently we are only allowing 10 people every 30 minutes, so make sure to reserve a spot!"
        />
        <DesktopCalendar />
      </RootStyle>
    </Page>
  );
}
