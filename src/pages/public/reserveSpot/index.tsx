import { Box, Button, Container, Grid, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Header } from 'src/components/Header';
import { TextAnimate, varFade } from 'src/components/animate';
import { getEvent } from 'src/api/events';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { fDateTime, formatTime } from 'src/utils/formatTime';
import { useNavigate, useParams } from 'react-router';
import { createReservation } from 'src/api/reservation';
import { getApiErrorMessage } from 'src/utils/axios';
import { MakeReservation } from 'src/pages/public/reserveSpot/components/MakeReservation';
import { Shopper } from 'src/@types/shopping';
import { ReservationBody } from 'src/@types/reservation';
import { SuccessScreen } from 'src/pages/public/reserveSpot/components/SuccessScreen';
import Iconify from 'src/components/Iconify';
import { PATH_PAGE } from 'src/routes/paths';
import Page from 'src/components/Page';
import appIcons from 'src/appIcons';
import { useTranslation } from 'react-i18next';
import { AvailableSpots, Event } from 'src/@types/calendar';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const ReserveSpot = () => {
  const params = useParams();
  const navigate = useNavigate();

  const { t } = useTranslation(['reservation']);

  const [reservationSaved, setReservationSaved] = useState<boolean>(false);
  const [spotsList, setSpotsList] = useState<AvailableSpots>({});

  const { data } = useGetData<Event>(`${QueryKey.event}/${params.eventId}`, () =>
    getEvent({ id: params.eventId || '' })
  );

  useEffect(() => {
    if (data) {
      setSpotsList(data.availableSpots ?? ({} as AvailableSpots));
    }
  }, [data]);

  const makeReservation = async (user: Shopper | null, selectedTime: string): Promise<string> => {
    if (user) {
      const { _id, ...resetUser } = user;

      const response = await createReservation({
        ...resetUser,
        spotId: data?.spot || '',
        eventId: params.eventId || '',
        timeSlot: selectedTime.split('(')[0].trim(),
      } as ReservationBody)
        .then(() => {
          setReservationSaved(true);
          return '';
        })
        .catch((error: unknown) =>
          getApiErrorMessage(error, 'Error when making reservation. Please try again.')
        );

      return response;
    }

    return 'Error when making reservation. Please try again.';
  };

  return (
    <Page title={t('reservation:title')}>
      <RootStyle>
        <Header
          title={
            <>
              <TextAnimate
                text={t('reservation:reserveSpot.titlePart1')}
                sx={{ color: 'primary.main', marginBottom: '-1rem' }}
                variants={varFade().inRight}
              />
              <br />
              <Box sx={{ display: 'inline-flex', color: 'common.white' }}>
                <TextAnimate text={t('reservation:reserveSpot.titlePart2')} />
              </Box>
            </>
          }
          subtitle={
            <Grid sx={{ mt: 2 }}>
              <Typography
                variant="h6"
                sx={{
                  color: 'common.white',
                  fontWeight: 'fontWeightMedium',
                }}
              >
                {data?.name}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: 'common.white',
                  fontWeight: 'fontWeightMedium',
                }}
              >
                {data?.start && data?.end && (
                  <>
                    {fDateTime(data.start)} - {formatTime(data.end)}
                  </>
                )}
              </Typography>
              {data?.description && (
                <Typography
                  variant="h6"
                  sx={{
                    color: 'common.white',
                    fontWeight: 'fontWeightMedium',
                  }}
                >
                  Description: {data.description}
                </Typography>
              )}
            </Grid>
          }
        />
        <Container sx={{ my: 7 }}>
          <Button
            sx={{ mt: -3, mb: 3 }}
            onClick={() => navigate(PATH_PAGE.reservation, { replace: true })}
          >
            <Iconify icon={appIcons.arrow.full.left} width={32} height={32} sx={{ mr: 1 }} />{' '}
            {t('reservation:reserveSpot.backToEvents')}
          </Button>

          {reservationSaved ? (
            <SuccessScreen />
          ) : (
            <MakeReservation spots={spotsList} makeReservation={makeReservation} />
          )}
        </Container>
      </RootStyle>
    </Page>
  );
};

export default ReserveSpot;
