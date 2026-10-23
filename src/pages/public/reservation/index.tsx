import 'react-calendar/dist/Calendar.css';
import { styled } from '@mui/material/styles';
import { Header } from 'src/components/Header';
import { Typography } from '@mui/material';
import { EventCalendar } from 'src/pages/admin/calendar/components';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getEvents } from 'src/api/calendar';
import { Event } from 'src/@types/calendar';
import Page from 'src/components/Page';
import { Trans, useTranslation } from 'react-i18next';
import { Status } from 'src/components/RenderComponent';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

export default function Reservation() {
  const { t } = useTranslation(['reservation']);
  const { data = [], status } = useGetData(QueryKey.events, getEvents);

  return (
    <Page title={t('reservation:title')}>
      <RootStyle>
        <Header
          title={t('reservation:title')}
          subtitle={
            <Typography
              variant="h4"
              sx={{
                mt: 5,
                color: 'common.white',
                fontWeight: 'fontWeightMedium',
              }}
            >
              <Trans i18nKey="reservation:subtitle" components={{ BreakComponent: <br /> }} />
            </Typography>
          }
        />
        <EventCalendar events={(data as Event[]) || []} status={status as Status} />
      </RootStyle>
    </Page>
  );
}
