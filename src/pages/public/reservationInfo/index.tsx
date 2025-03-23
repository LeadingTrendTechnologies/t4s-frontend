import { Grid, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { ReservationBody, ReservationDetails } from 'src/@types/reservation';
import { User } from 'src/@types/user';
import { getUserReservations } from 'src/api/reservation';
import { Header } from 'src/components/Header';
import Page from 'src/components/Page';
import { ReservationDisplay } from 'src/pages/public/reservationInfo/components/ReservationDisplay';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const ReservationInfo = () => {
  const { id = '' } = useParams();

  const [user, setUser] = useState<User | undefined>();
  const [reservations, setReservations] = useState<ReservationDetails[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    getUserReservations(id)
      .then((response) => {
        setUser(response.user);
        setReservations(response.reservations);
      })
      .catch((err) => {
        setError(err.message);
      });
  }, [id]);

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
              {error ? error : user && `${user.firstName} ${user.lastName}'s Reservations`}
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
              {error
                ? 'Make sure that your code is correct in the url above.'
                : 'Need to change the time or delete a reservation? We can help!'}
            </Typography>
          }
        />
        {!error && (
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
            <ReservationDisplay reservations={reservations} />
          </Grid>
        )}
      </RootStyle>
    </Page>
  );
};

export default ReservationInfo;
