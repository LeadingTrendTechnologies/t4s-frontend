import { Grid, styled, Typography } from '@mui/material';
import { useParams } from 'react-router';
import { ShopperReservationsResponse } from 'src/@types/shopper';
import { getShopperReservations } from 'src/api/shopper';
import { Header } from 'src/components/Header';
import Page from 'src/components/Page';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { ReservationDisplay } from 'src/pages/public/reservationInfo/components/ReservationDisplay';
import { getConnectionErrorMessage, isConnectionError } from 'src/utils/axios';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const ReservationInfo = () => {
  const { id = '' } = useParams();
  const { data, isError, error } = useGetData<ShopperReservationsResponse>([QueryKey.shopperReservations, id], () => getShopperReservations(id), {
    enabled: !!id,
  })
  const connectionFailure = isError && isConnectionError(error);

  return (
    <Page title="Reservation">
      <RootStyle>
        <Header
          title={
            <Typography
              variant="h2"
              sx={{
                color: 'common.white',
              }}
            >
              {connectionFailure
                ? "Couldn't load reservations"
                : isError
                  ? 'Error fetching reservations'
                  : data?.firstName && `${data?.firstName}'s Reservations`}
            </Typography>
          }
          subtitle={
            <Typography
              variant="h4"
              sx={{
                mt: 5,
                color: 'common.white',
                fontWeight: 'fontWeightMedium',
              }}
            >
              {connectionFailure
                ? getConnectionErrorMessage()
                : isError
                  ? 'Make sure that your code is correct in the url above.'
                  : 'Need to change the time or delete a reservation? We can help!'}
            </Typography>
          }
        />
        {!isError && (
          <Grid
            container
            direction="column"
            alignItems="center"
            justifyContent="center"
            sx={{ p: 3, mb: 4 }}
          >
            <Typography variant="h3" sx={{ my: 3 }}>
              Upcoming Reservations
            </Typography>
            <ReservationDisplay reservations={data?.reservations ?? []} shopperId={id} />
          </Grid>
        )}
      </RootStyle>
    </Page>
  );
};

export default ReservationInfo;
