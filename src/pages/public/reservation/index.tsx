import { Container, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Header } from 'src/components/Header';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getEvents } from 'src/api/events';
import { Event } from 'src/@types/calendar';
import Page from 'src/components/Page';
import { Trans, useTranslation } from 'react-i18next';
import { Status } from 'src/components/RenderComponent';
import { EventCardList } from './components/EventCardList';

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
        <Container sx={{ my: 7 }}>
          <EventCardList
            events={(data as Event[]) || []}
            status={status as Status}
            showEmptyDetail
            showReserveHint
          />
        </Container>
      </RootStyle>
    </Page>
  );
}
