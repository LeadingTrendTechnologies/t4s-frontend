// @mui
import 'react-calendar/dist/Calendar.css';
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
// sections
import { Header } from 'src/components/Header';
import { Typography } from '@mui/material';
import { EventCalendar } from 'src/components/calendar';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getEvents } from 'src/api/calendar';
import { Event } from 'src/@types/calendar';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Reservation() {
  const { data } = useGetData(QueryKey.events, getEvents);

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
        <EventCalendar events={(data as Event[]) || []} />
      </RootStyle>
    </Page>
  );
}
