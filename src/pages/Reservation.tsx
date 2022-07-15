// @mui
import 'react-calendar/dist/Calendar.css';
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
// sections
import { Header } from 'src/components/Header';
import { DesktopCalendar } from 'src/sections/reservation/DesktopCalendar';
import { Typography } from '@mui/material';
import Calendar from 'react-calendar';
import { useState } from 'react';
import { EventCalendar } from 'src/components/calendar';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Reservation() {
  const [value, onChange] = useState(new Date());
  return (
    <Page title="Reservation">
      <RootStyle>
        <Header
          title="Reservation"
          subtitle={
            <Typography
              variant="h4"
              sx={{
                mt: 5,
                color: 'common.white',
                fontWeight: 'fontWeightMedium',
              }}
            >
              Currently we are only allowing 10 people every 30 minutes, <br /> so make sure to
              reserve a spot!
            </Typography>
          }
        />
        <EventCalendar />
      </RootStyle>
    </Page>
  );
}
